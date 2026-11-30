import { createClient } from "../../../lib/supabase/server"
import { NextResponse } from "next/server"
import { HTTP, apiError, isInvalidInputError, isUuid } from "../../../lib/api-errors"
import { COURSEWORK_BUCKET, storagePathFromLegacyUrl } from "../../../lib/coursework-storage"
import { enqueueStorageCleanup } from "../../../lib/db"

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    if (!id) {
      return apiError("Document ID required", HTTP.BAD_REQUEST)
    }
    // Reject a malformed id here rather than letting Postgres throw on the uuid
    // cast, which would otherwise surface as a misleading 500.
    if (!isUuid(id)) {
      return apiError("That document ID isn't valid.", HTTP.BAD_REQUEST)
    }

    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    // `.select()` makes the delete report which rows it actually removed.
    // Without it, deleting a document that doesn't exist — or belongs to
    // somebody else — succeeds silently and we'd wrongly return 200.
    // We also need the storage path back, so select it here: once the row is
    // gone there is nothing left to tell us which object to remove.
    const { data: deleted, error } = await supabase
      .from("documents")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)
      .select("id, storage_path, file_url, filename")

    if (error) {
      if (isInvalidInputError(error)) {
        return apiError("That document ID isn't valid.", HTTP.BAD_REQUEST)
      }
      console.error("[documents] Delete error:", error)
      return apiError("Failed to delete document", HTTP.INTERNAL_SERVER_ERROR)
    }

    if (!deleted || deleted.length === 0) {
      return apiError(
        "That document no longer exists, or it isn't yours.",
        HTTP.NOT_FOUND,
      )
    }

    // ── Remove the stored file alongside the row ─────────────────────────────
    // The row is already gone, so the user's delete has succeeded. If storage
    // removal fails we must not fail the request — we record a retryable task
    // instead, otherwise the object leaks silently (which is exactly how the
    // existing orphans were created).
    const row = deleted[0] as {
      storage_path?: string | null
      file_url?: string | null
      filename?: string | null
    }
    const { notifyUser } = await import("../../../lib/email/events")
    notifyUser("document_deleted", user, { filename: row.filename || undefined })
    const storagePath = row.storage_path ?? storagePathFromLegacyUrl(row.file_url)

    if (storagePath) {
      let failure: string | null = null
      try {
        const { error: storageError } = await supabase.storage
          .from(COURSEWORK_BUCKET)
          .remove([storagePath])
        if (storageError) failure = storageError.message
      } catch (err) {
        failure = err instanceof Error ? err.message : "unknown storage error"
      }

      if (failure) {
        console.error("[documents] Storage delete failed, queueing retry:", failure)
        await enqueueStorageCleanup(user.id, storagePath, id, failure)
        return NextResponse.json({ success: true, storageCleanup: "queued" })
      }
    } else {
      // Nothing to delete — the row never had a usable object key. Surfaced by
      // the reconciliation report rather than failing the user's request.
      console.warn("[documents] Deleted document had no storage path:", id)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[documents] Delete error:", err)
    return apiError("Failed to delete document", HTTP.INTERNAL_SERVER_ERROR)
  }
}

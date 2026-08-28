import { createClient } from "@/lib/supabase/server"
import { createDocument, consumeOneUploadCredit, enqueueStorageCleanup } from "@/lib/db"
import { NextResponse } from "next/server"
import { HTTP, apiError } from "@/lib/api-errors"
import { COURSEWORK_BUCKET, buildCourseworkPath } from "@/lib/coursework-storage"

// Matches the client-side dropzone limit and the Gemini inline-data cap used by
// /api/documents/analyze. Enforced here too — the browser limit is a courtesy,
// not a control.
const MAX_BYTES = 18 * 1024 * 1024

const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "txt"] as const

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    // ── Validate the file BEFORE spending the upload credit ──────────────────
    // A rejected upload must not cost the user their 20 KES.
    let formData: FormData
    try {
      formData = await request.formData()
    } catch {
      return apiError(
        "That upload wasn't a valid file submission.",
        HTTP.BAD_REQUEST,
      )
    }

    const file = formData.get("file")

    if (!file || !(file instanceof File) || file.size === 0) {
      return apiError("No file provided", HTTP.BAD_REQUEST)
    }

    if (file.size > MAX_BYTES) {
      return apiError(
        `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 18 MB.`,
        HTTP.PAYLOAD_TOO_LARGE,
      )
    }

    const fileExt = file.name.split(".").pop()?.toLowerCase()
    if (!fileExt || !ALLOWED_EXTENSIONS.includes(fileExt as (typeof ALLOWED_EXTENSIONS)[number])) {
      return apiError(
        "We can only read PDF, DOCX, DOC and TXT files.",
        HTTP.UNSUPPORTED_MEDIA_TYPE,
      )
    }

    // ── The file is acceptable — now charge for it ───────────────────────────
    const consumed = await consumeOneUploadCredit(user.id)
    if (!consumed) {
      return apiError("Payment required", HTTP.PAYMENT_REQUIRED, {
        code: "PAYMENT_REQUIRED",
      })
    }

    // Upload file to Supabase Storage. The `<user_id>/` prefix is what the
    // bucket's RLS policies match on, so it must stay.
    const storagePath = buildCourseworkPath(user.id, fileExt)

    const { error: uploadError } = await supabase.storage
      .from(COURSEWORK_BUCKET)
      .upload(storagePath, file)

    if (uploadError) {
      console.error("[v0] Upload error:", uploadError)
      return apiError("Failed to upload file", HTTP.INTERNAL_SERVER_ERROR)
    }

    // Persist only the object key. The bucket is private, so a public URL would
    // be both useless and a leak if it ever escaped.
    let document
    try {
      document = await createDocument(user.id, file.name, storagePath)
    } catch (dbError) {
      // The object is already in the bucket; without the row it would be an
      // orphan, so remove it before returning.
      console.error("[v0] Failed to record document, rolling back upload:", dbError)
      const { error: rollbackError } = await supabase.storage
        .from(COURSEWORK_BUCKET)
        .remove([storagePath])
      if (rollbackError) {
        await enqueueStorageCleanup(
          user.id,
          storagePath,
          null,
          `upload rollback failed: ${rollbackError.message}`,
        )
      }
      return apiError("Failed to upload document", HTTP.INTERNAL_SERVER_ERROR)
    }

    // Analysis is triggered by the client after upload (so the request has auth cookies and RLS allows reading the document)
    return NextResponse.json(document)
  } catch (error) {
    console.error("[v0] Error uploading document:", error)
    return apiError("Failed to upload document", HTTP.INTERNAL_SERVER_ERROR)
  }
}

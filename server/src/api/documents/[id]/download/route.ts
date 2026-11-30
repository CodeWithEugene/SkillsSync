import { createClient } from "../../../../lib/supabase/server"
import { NextResponse } from "next/server"
import { HTTP, apiError, isUuid } from "../../../../lib/api-errors"
import {
  COURSEWORK_BUCKET,
  SIGNED_URL_TTL_SECONDS,
  isOwnedBy,
  storagePathFromLegacyUrl,
} from "../../../../lib/coursework-storage"

/**
 * Authorized retrieval for a coursework file.
 *
 * The `coursework` bucket is private, so this is the only way to read a stored
 * document. It mints a short-lived signed URL for the owner and nobody else.
 *
 *   GET /api/documents/<id>/download        → 302 to the signed URL
 *   GET /api/documents/<id>/download?json=1 → { url, expiresIn }
 *
 * Anonymous callers get 401; another user's document reads as 404 because RLS
 * hides the row entirely.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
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

    const { data: document, error: docError } = await supabase
      .from("documents")
      .select("id, user_id, storage_path, file_url")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle()

    if (docError || !document) {
      return apiError("Document not found", HTTP.NOT_FOUND)
    }

    const storagePath =
      document.storage_path ?? storagePathFromLegacyUrl(document.file_url)
    if (!storagePath) {
      return apiError("This document's file is missing.", HTTP.NOT_FOUND)
    }

    // Belt and braces: the row is already owner-scoped, but the signed URL is
    // generated from a path, so verify the path is inside this user's folder
    // before signing anything.
    if (!isOwnedBy(storagePath, user.id)) {
      console.error("[documents/download] Path/owner mismatch on document:", id)
      return apiError("Document not found", HTTP.NOT_FOUND)
    }

    const { data: signed, error: signError } = await supabase.storage
      .from(COURSEWORK_BUCKET)
      .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS)

    if (signError || !signed?.signedUrl) {
      console.error("[documents/download] Could not sign URL:", signError)
      const missing = /not.?found/i.test(signError?.message ?? "")
      return apiError(
        missing ? "This document's file is missing." : "Couldn't prepare that download.",
        missing ? HTTP.NOT_FOUND : HTTP.BAD_GATEWAY,
      )
    }

    const wantsJson = new URL(request.url).searchParams.get("json") === "1"
    if (wantsJson) {
      return NextResponse.json({
        url: signed.signedUrl,
        expiresIn: SIGNED_URL_TTL_SECONDS,
      })
    }

    // Don't let a proxy or the browser cache a credentialed, expiring link.
    return NextResponse.redirect(signed.signedUrl, {
      status: 302,
      headers: { "Cache-Control": "private, no-store" },
    })
  } catch (err) {
    console.error("[documents/download] Error:", err)
    return apiError("Couldn't prepare that download.", HTTP.INTERNAL_SERVER_ERROR)
  }
}

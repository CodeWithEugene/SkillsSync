import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "../../../lib/supabase-auth"
import { toggleProfilePublic } from "../../../lib/db"
import { HTTP, apiError, readJsonBody } from "../../../lib/api-errors"

export async function POST(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorized", HTTP.UNAUTHORIZED)

  const parsed = await readJsonBody<{ isPublic?: unknown }>(request)
  if (!parsed.ok) return parsed.response

  if (typeof parsed.data.isPublic !== "boolean") {
    return apiError("`isPublic` must be true or false.", HTTP.BAD_REQUEST)
  }
  const isPublic = parsed.data.isPublic

  try {
    await toggleProfilePublic(user.id, isPublic)
    const { notifyUser, publicProfileUrl } = await import("../../../lib/email/events")
    if (isPublic) {
      notifyUser("profile_public", user, { profileUrl: publicProfileUrl(user.id) })
    } else {
      notifyUser("profile_private", user)
    }
    return NextResponse.json({ isPublic })
  } catch (error) {
    // Log the real cause, return a generic message. Passing `error.message`
    // straight to the browser leaks database internals to anyone who can
    // trigger a failure.
    console.error("[profile/visibility] Toggle failed:", error)
    return apiError(
      "Couldn't update your sharing setting. Please try again.",
      HTTP.INTERNAL_SERVER_ERROR,
    )
  }
}

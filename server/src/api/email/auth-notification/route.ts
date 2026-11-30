import { NextRequest, NextResponse } from "next/server"
import { createClient } from "../../../lib/supabase/server"
import { sendAuthNotification } from "../../../lib/email"
import { displayFirstName } from "../../../lib/email/brand"
import { signInContextFromRequest } from "../../../lib/email/sign-in-context"
import { HTTP, apiError, upstreamStatus } from "../../../lib/api-errors"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const type = body?.type

    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user?.email) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    if (type === "password_changed") {
      const { notifyUser } = await import("../../../lib/email/events")
      notifyUser("password_changed", user)
      return NextResponse.json({ ok: true })
    }

    const kind = type === "signup" ? "signup" : "login"
    await sendAuthNotification(
      user.email,
      kind,
      displayFirstName(user.user_metadata, user.email),
      kind === "login" ? await signInContextFromRequest(request) : undefined,
    )
    return NextResponse.json({ ok: true })
  } catch (err) {
    // Missing Brevo credentials or an unreachable mail API is an upstream/
    // deployment issue (503/502), not a bug in this handler.
    console.error("Auth notification email failed:", err)
    return apiError("Failed to send notification", upstreamStatus(err))
  }
}

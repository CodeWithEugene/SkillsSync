import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { sendAuthNotification } from "@/lib/email"
import { HTTP, apiError, upstreamStatus } from "@/lib/api-errors"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}))
    const type = body?.type === "signup" ? "signup" : "login"

    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user?.email) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    await sendAuthNotification(user.email, type)
    return NextResponse.json({ ok: true })
  } catch (err) {
    // Missing SMTP config or an unreachable mail server is an upstream/
    // deployment issue (503/502), not a bug in this handler.
    console.error("Auth notification email failed:", err)
    return apiError("Failed to send notification", upstreamStatus(err))
  }
}

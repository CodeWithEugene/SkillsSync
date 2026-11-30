import { NextRequest, NextResponse } from "next/server"
import { createClient } from "../../../lib/supabase/server"
import { sendAuthNotification } from "../../../lib/email"
import { displayFirstName } from "../../../lib/email/brand"
import { HTTP, apiError, readJsonBody } from "../../../lib/api-errors"
import { generateAuthEmailLink, magicLinkUrl, safeAppOrigin } from "../../../lib/email/auth-links"
import { signInContextFromRequest } from "../../../lib/email/sign-in-context"

export async function POST(request: NextRequest) {
  try {
    const parsed = await readJsonBody<{
      action?: string
      code?: string
      email?: string
    }>(request)
    if (!parsed.ok) return parsed.response

    const { action, code, email } = parsed.data
    if (!email) return apiError("Email is required", HTTP.BAD_REQUEST)

    const supabase = await createClient()

    if (action === "send") {
      const { data: users, error } = await supabase.rpc("get_user_by_email", { user_email: email })
      if (error || !users || users.length === 0) {
        return apiError(
          "No account found with this email. Please sign up first.",
          HTTP.NOT_FOUND,
        )
      }

      const origin = safeAppOrigin(request)
      let link
      try {
        link = await generateAuthEmailLink("magiclink", email, `${origin}/auth/callback`)
      } catch (err) {
        const reason = err instanceof Error ? err.message.toLowerCase() : ""
        if (
          reason.includes("rate limit") ||
          reason.includes("security purposes") ||
          reason.includes("too many")
        ) {
          return apiError(
            "Too many attempts. Please wait a moment and try again.",
            HTTP.TOO_MANY_REQUESTS,
          )
        }
        console.error("[auth/otp] generateLink failed:", err)
        return apiError("Failed to send sign-in code. Please try again.", HTTP.BAD_GATEWAY)
      }
      if (!link) {
        return apiError("Failed to send sign-in code. Please try again.", HTTP.BAD_GATEWAY)
      }

      try {
        const { sendSkillSyncEmail } = await import("../../../lib/email")
        await sendSkillSyncEmail("otp_code", email, {
          firstName: link.firstName,
          otpCode: link.emailOtp,
          actionUrl: magicLinkUrl(origin, link.hashedToken),
        })
      } catch (err) {
        console.error("[auth/otp] email failed:", err)
        return apiError("Failed to send sign-in code. Please try again.", HTTP.BAD_GATEWAY)
      }

      return NextResponse.json({ success: true })
    }

    if (action === "verify") {
      if (!code) {
        return apiError("OTP code is required", HTTP.BAD_REQUEST)
      }
      // Verify OTP using Supabase's built-in verification
      let authData
      let verifyError
      const first = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: "magiclink",
      })
      authData = first.data
      verifyError = first.error
      if (verifyError || !authData.user) {
        const second = await supabase.auth.verifyOtp({
          email,
          token: code,
          type: "email",
        })
        authData = second.data
        verifyError = second.error
      }

      if (verifyError || !authData.user) {
        console.error("OTP verification failed:", verifyError)
        const reason = verifyError?.message?.toLowerCase() ?? ""
        if (reason.includes("rate limit") || reason.includes("too many")) {
          return apiError(
            "Too many attempts. Please wait a moment and try again.",
            HTTP.TOO_MANY_REQUESTS,
          )
        }
        return apiError(
          verifyError?.message || "Invalid or expired OTP code",
          HTTP.UNAUTHORIZED,
        )
      }

      // Check if user has completed onboarding
      const { data: userGoal } = await supabase
        .from("user_goals")
        .select("onboarding_completed")
        .eq("user_id", authData.user.id)
        .single()

      // Determine redirect path based on onboarding status
      const redirectPath = userGoal?.onboarding_completed ? "/dashboard" : "/onboarding"

      // Send sign-in notification email (fire-and-forget)
      const verifiedEmail = authData.user.email
      const verifiedUser = authData.user
      if (verifiedEmail) {
        void (async () => {
          try {
            await sendAuthNotification(
              verifiedEmail,
              "login",
              displayFirstName(verifiedUser.user_metadata, verifiedEmail),
              await signInContextFromRequest(request),
            )
          } catch (err) {
            console.error("Auth notification email failed:", err)
          }
        })()
      }

      // OTP verified successfully - session is automatically created by Supabase
      return NextResponse.json({
        success: true,
        redirect: redirectPath
      })
    }

    return apiError("Invalid action", HTTP.BAD_REQUEST)
  } catch (error) {
    // Without this the handler could throw and Next.js would answer with an HTML
    // error page, which the login form can't parse as JSON.
    console.error("[auth/otp] Unexpected error:", error)
    return apiError(
      "Couldn't process that request. Please try again.",
      HTTP.INTERNAL_SERVER_ERROR,
    )
  }
}

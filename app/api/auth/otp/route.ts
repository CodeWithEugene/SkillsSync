import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { sendAuthNotification } from "@/lib/email"
import { HTTP, apiError, readJsonBody } from "@/lib/api-errors"

const EMAIL_USER = process.env.GMAIL_USER
const EMAIL_PASS = process.env.GMAIL_APP_PASSWORD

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
      // Check if user exists first
      const { data: users, error } = await supabase.rpc('get_user_by_email', { user_email: email })
      if (error || !users || users.length === 0) {
        return apiError(
          "No account found with this email. Please sign up first.",
          HTTP.NOT_FOUND,
        )
      }

      // Use Supabase's built-in OTP system
      const { error: otpError } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/auth/callback`,
        }
      })

      if (otpError) {
        console.error("Failed to send OTP:", otpError)
        const reason = otpError.message.toLowerCase()
        // Supabase enforces a cooldown between OTP requests. That's a 429 with a
        // retry hint, not a 500 — nothing is broken, the caller is just early.
        if (
          reason.includes("rate limit") ||
          reason.includes("security purposes") ||
          reason.includes("too many")
        ) {
          return apiError(otpError.message, HTTP.TOO_MANY_REQUESTS)
        }
        // The email provider failed on us — an upstream problem, so 502.
        return apiError(`Failed to send OTP: ${otpError.message}`, HTTP.BAD_GATEWAY)
      }

      return NextResponse.json({ success: true })
    }

    if (action === "verify") {
      if (!code) {
        return apiError("OTP code is required", HTTP.BAD_REQUEST)
      }
      // Verify OTP using Supabase's built-in verification
      const { data: authData, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: 'email'
      })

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
      if (verifiedEmail) {
        sendAuthNotification(verifiedEmail, "login").catch((err) => console.error("Auth notification email failed:", err))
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

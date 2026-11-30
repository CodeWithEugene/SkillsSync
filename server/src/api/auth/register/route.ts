import { createClient } from "../../../lib/supabase/server"
import { NextResponse } from "next/server"
import { validatePasswordStrength } from "../../../lib/password-validation"
import { HTTP, apiError, readJsonBody } from "../../../lib/api-errors"

// Legacy compatibility endpoint - redirects to the signup page
export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{ email?: string; password?: string }>(request)
    if (!parsed.ok) return parsed.response

    const { email, password } = parsed.data

    if (!email || !password) {
      return apiError("Email and password are required", HTTP.BAD_REQUEST)
    }

    // Validate password strength server-side
    const passwordValidation = validatePasswordStrength(password)
    if (!passwordValidation.isValid) {
      return apiError(
        `Password validation failed: ${passwordValidation.errors.join(". ")}`,
        HTTP.BAD_REQUEST,
      )
    }

    const supabase = await createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      const reason = error.message.toLowerCase()

      // An email that's already taken is a conflict with existing state, not a
      // malformed request — 409 lets the client offer "sign in instead".
      if (
        reason.includes("already registered") ||
        reason.includes("already exists") ||
        reason.includes("user already")
      ) {
        return apiError(
          "An account with that email already exists. Try signing in instead.",
          HTTP.CONFLICT,
        )
      }

      // Supabase throttles signup attempts; 429 tells the client to back off
      // rather than presenting this as the user's mistake.
      if (reason.includes("rate limit") || reason.includes("too many")) {
        return apiError(
          "Too many attempts. Please wait a moment and try again.",
          HTTP.TOO_MANY_REQUESTS,
        )
      }

      return apiError(error.message, HTTP.BAD_REQUEST)
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error in register route:", error)
    return apiError("Failed to register", HTTP.INTERNAL_SERVER_ERROR)
  }
}

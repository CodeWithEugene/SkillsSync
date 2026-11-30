import { NextRequest, NextResponse } from "next/server"
import { HTTP, apiError, readJsonBody } from "../../../lib/api-errors"
import { generateAuthEmailLink, isValidEmailAddress, recoveryUrl, safeAppOrigin } from "../../../lib/email/auth-links"

/**
 * Branded password-reset mail via Brevo.
 *
 * Uses generateLink so Supabase does not send its own (unbranded) recovery
 * email. Always answers { sent: true } for a well-formed address so we do not
 * leak whether an account exists.
 */
export async function POST(request: NextRequest) {
  const parsed = await readJsonBody<{ email?: unknown }>(request)
  if (!parsed.ok) return parsed.response

  const raw = parsed.data.email
  if (typeof raw !== "string" || !raw.trim()) {
    return apiError("Please enter your email address.", HTTP.BAD_REQUEST)
  }

  const email = raw.trim().toLowerCase()
  if (!isValidEmailAddress(email)) {
    return apiError("That doesn't look like a valid email address.", HTTP.BAD_REQUEST)
  }

  try {
    const origin = safeAppOrigin(request)
    let link
    try {
      link = await generateAuthEmailLink("recovery", email, `${origin}/auth/update-password`)
    } catch (err) {
      const reason = err instanceof Error ? err.message.toLowerCase() : ""
      if (
        reason.includes("user not found") ||
        reason.includes("unable to find") ||
        reason.includes("email not found")
      ) {
        return NextResponse.json({ sent: true })
      }
      if (
        reason.includes("rate limit") ||
        reason.includes("security purposes") ||
        reason.includes("too many")
      ) {
        return apiError(
          "Too many reset attempts. Please wait a minute and try again.",
          HTTP.TOO_MANY_REQUESTS,
        )
      }
      console.error("[auth/reset-password] generateLink failed:", err)
      return apiError("Couldn't start a password reset. Please try again.", HTTP.BAD_GATEWAY)
    }

    if (link) {
      const { sendSkillSyncEmail } = await import("../../../lib/email")
      try {
        await sendSkillSyncEmail("password_reset", email, {
          firstName: link.firstName,
          resetUrl: recoveryUrl(origin, link.hashedToken),
        })
      } catch (err) {
        console.error("[auth/reset-password] email failed:", err)
        return apiError(
          "Couldn't send the reset email. Please try again in a minute.",
          HTTP.BAD_GATEWAY,
        )
      }
    }
  } catch (err) {
    console.error("[auth/reset-password] unexpected:", err)
    return apiError("Couldn't send the reset email. Please try again.", HTTP.BAD_GATEWAY)
  }

  return NextResponse.json({ sent: true })
}

import { NextRequest, NextResponse } from "next/server"
import { HTTP, apiError, readJsonBody } from "@/lib/api-errors"
import { generateAuthEmailLink, isValidEmailAddress, recoveryUrl, safeAppOrigin } from "@/lib/email/auth-links"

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
    const link = await generateAuthEmailLink("recovery", email, `${origin}/auth/update-password`)
    if (link) {
      const { sendSkillSyncEmail } = await import("@/lib/email")
      await sendSkillSyncEmail("password_reset", email, {
        firstName: link.firstName,
        resetUrl: recoveryUrl(origin, link.hashedToken),
      })
    }
  } catch (err) {
    console.error("[auth/reset-password] generateLink failed:", err)
  }

  return NextResponse.json({ sent: true })
}

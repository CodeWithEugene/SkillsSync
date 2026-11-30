import { NextResponse } from "next/server"
import { createAdminClient } from "../../lib/supabase/admin"
import { createClient } from "../../lib/supabase/server"
import { HTTP, apiError, isUniqueViolation, readJsonBody } from "../../lib/api-errors"
import { displayFirstName } from "../../lib/email/brand"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_EMAIL_LENGTH = 254
const SOURCES = ["landing-footer", "you"] as const

async function newsletterDb() {
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) return createAdminClient()
  return createClient()
}

/**
 * Newsletter sign-up from the landing footer or You.
 *
 * Saves the address in `newsletter_subscribers`, adds the contact to the
 * SkillsSync Newsletter list in Brevo, and sends a confirmation email.
 */
export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{ email?: unknown; source?: unknown }>(request)
    if (!parsed.ok) return parsed.response

    const raw = parsed.data.email
    if (typeof raw !== "string" || !raw.trim()) {
      return apiError("Please enter your email address.", HTTP.BAD_REQUEST)
    }

    const email = raw.trim().toLowerCase()
    const source =
      typeof parsed.data.source === "string" && SOURCES.includes(parsed.data.source as (typeof SOURCES)[number])
        ? parsed.data.source
        : "landing-footer"

    if (email.length > MAX_EMAIL_LENGTH) {
      return apiError("That email address is too long.", HTTP.BAD_REQUEST)
    }
    if (!EMAIL_RE.test(email)) {
      return apiError("That doesn't look like a valid email address.", HTTP.BAD_REQUEST)
    }

    const supabase = await newsletterDb()
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email, source })

    let alreadySubscribed = false
    if (error) {
      if (!isUniqueViolation(error)) {
        console.error("[newsletter] Insert failed:", error)
        return apiError(
          "Couldn't save your subscription. Please try again.",
          HTTP.INTERNAL_SERVER_ERROR,
        )
      }
      alreadySubscribed = true
    }

    try {
      const { clearUnsubscribe } = await import("../../lib/email/unsubscribe")
      await clearUnsubscribe(email)
    } catch (err) {
      console.error("[newsletter] clear unsubscribe failed:", err)
    }

    try {
      const { addNewsletterContact } = await import("../../lib/email/newsletter")
      await addNewsletterContact(email)
    } catch (err) {
      console.error("[newsletter] Brevo list add failed:", err)
    }

    if (!alreadySubscribed) {
      const { notifyEmail } = await import("../../lib/email")
      notifyEmail("newsletter", email, { firstName: displayFirstName(undefined, email) })
    }

    return NextResponse.json(
      { subscribed: true, alreadySubscribed },
      { status: alreadySubscribed ? 200 : 201 },
    )
  } catch (err) {
    console.error("[newsletter] Unexpected error:", err)
    return apiError(
      "Couldn't save your subscription. Please try again.",
      HTTP.INTERNAL_SERVER_ERROR,
    )
  }
}

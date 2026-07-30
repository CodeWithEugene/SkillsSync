import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { HTTP, apiError, isUniqueViolation, readJsonBody } from "@/lib/api-errors"

// Same shape used for the payer email in /api/payments/initiate — kept
// consistent rather than introducing a second notion of "valid email".
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const MAX_EMAIL_LENGTH = 254 // RFC 5321 practical limit

/**
 * Newsletter sign-up from the landing footer.
 *
 * Stores the address in `newsletter_subscribers` (scripts/013). No third-party
 * marketing provider is involved, so nothing leaves our own database — see
 * app/privacy/page.tsx, which is linked at the point of collection.
 */
export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{ email?: unknown }>(request)
    if (!parsed.ok) return parsed.response

    const raw = parsed.data.email
    if (typeof raw !== "string" || !raw.trim()) {
      return apiError("Please enter your email address.", HTTP.BAD_REQUEST)
    }

    const email = raw.trim().toLowerCase()

    if (email.length > MAX_EMAIL_LENGTH) {
      return apiError("That email address is too long.", HTTP.BAD_REQUEST)
    }
    // Validated on the server as well as in the browser: the client check is a
    // courtesy, this one is the actual guarantee.
    if (!EMAIL_RE.test(email)) {
      return apiError("That doesn't look like a valid email address.", HTTP.BAD_REQUEST)
    }

    const supabase = await createClient()
    // No `.select()` — RLS deliberately grants insert only, so reading the row
    // back would fail.
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email, source: "landing-footer" })

    if (error) {
      // Already on the list. A real outcome, reported honestly rather than
      // dressed up as a fresh subscription.
      if (isUniqueViolation(error)) {
        return NextResponse.json({ subscribed: true, alreadySubscribed: true })
      }
      console.error("[newsletter] Insert failed:", error)
      return apiError(
        "Couldn't save your subscription. Please try again.",
        HTTP.INTERNAL_SERVER_ERROR,
      )
    }

    return NextResponse.json({ subscribed: true, alreadySubscribed: false }, { status: 201 })
  } catch (err) {
    console.error("[newsletter] Unexpected error:", err)
    return apiError(
      "Couldn't save your subscription. Please try again.",
      HTTP.INTERNAL_SERVER_ERROR,
    )
  }
}

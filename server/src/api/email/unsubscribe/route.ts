import { NextRequest, NextResponse } from "next/server"
import { HTTP, apiError } from "../../../lib/api-errors"
import { displayFirstName } from "../../../lib/email/brand"
import { isValidEmailAddress } from "../../../lib/email/auth-links"
import {
  emailFromUnsubscribeToken,
  getMailPreferences,
  recordResubscribe,
  recordUnsubscribe,
  setNewsletterSubscription,
  unsubscribeToken,
} from "../../../lib/email/unsubscribe"

type Action = "unsubscribe" | "resubscribe" | "newsletter" | "send_link"

const linkSentAt = new Map<string, number>()
const LINK_COOLDOWN_MS = 60_000

function tokenEmail(token: string | null) {
  return token ? emailFromUnsubscribeToken(token) : null
}

function parseAction(value: unknown): Action | null {
  if (
    value === "unsubscribe" ||
    value === "resubscribe" ||
    value === "newsletter" ||
    value === "send_link"
  ) {
    return value
  }
  return null
}

/** One-click List-Unsubscribe (Gmail / Apple Mail) and the preferences form. */
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || ""
    let email = tokenEmail(request.nextUrl.searchParams.get("token"))
    let action: Action = "unsubscribe"
    let newsletter = false
    let signed = Boolean(email)

    if (contentType.includes("application/json")) {
      const body = (await request.json().catch(() => ({}))) as {
        token?: unknown
        email?: unknown
        action?: unknown
        newsletter?: unknown
      }
      const fromBody = typeof body.token === "string" ? tokenEmail(body.token) : null
      if (!email && fromBody) {
        email = fromBody
        signed = true
      }
      if (!email && typeof body.email === "string") email = body.email.trim().toLowerCase()
      action = parseAction(body.action) ?? "unsubscribe"
      newsletter = body.newsletter === true
    } else if (
      contentType.includes("application/x-www-form-urlencoded") ||
      contentType.includes("multipart/form-data")
    ) {
      const form = await request.formData()
      const formToken = form.get("token")
      const formEmail = form.get("email")
      if (!email && typeof formToken === "string") {
        email = tokenEmail(formToken)
        signed = Boolean(email)
      }
      if (!email && typeof formEmail === "string") email = formEmail.trim().toLowerCase()
    }

    if (!email || !isValidEmailAddress(email)) {
      return apiError("Missing or invalid unsubscribe link.", HTTP.BAD_REQUEST)
    }

    if (action === "send_link") {
      const last = linkSentAt.get(email) ?? 0
      if (Date.now() - last >= LINK_COOLDOWN_MS) {
        linkSentAt.set(email, Date.now())
        try {
          const { sendSkillSyncEmail } = await import("../../../lib/email")
          const actionUrl = `${request.nextUrl.origin}/unsubscribe?token=${encodeURIComponent(unsubscribeToken(email))}`
          await sendSkillSyncEmail("mail_preferences", email, {
            firstName: displayFirstName(undefined, email),
            actionUrl,
          })
        } catch (err) {
          console.error("[email/unsubscribe] preferences link failed:", err)
        }
      }
      return NextResponse.json({ sent: true })
    }

    if (!signed) {
      return apiError(
        "Use the unsubscribe link from a SkillsSync email, or request a new one.",
        HTTP.BAD_REQUEST,
      )
    }

    if (action === "resubscribe") {
      await recordResubscribe(email, { newsletter })
      return NextResponse.json({ resubscribed: true, ...(await getMailPreferences(email)) })
    }

    if (action === "newsletter") {
      await setNewsletterSubscription(email, newsletter)
      return NextResponse.json(await getMailPreferences(email))
    }

    await recordUnsubscribe(email)
    return NextResponse.json(await getMailPreferences(email))
  } catch (err) {
    console.error("[email/unsubscribe] Failed:", err)
    return apiError("Couldn't update your email preferences. Please try again.", HTTP.INTERNAL_SERVER_ERROR)
  }
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")
  const asJson = request.nextUrl.searchParams.get("json") === "1"
  const origin = request.nextUrl.origin
  const email = tokenEmail(token)

  if (asJson) {
    if (!email) return apiError("Missing or invalid unsubscribe link.", HTTP.BAD_REQUEST)
    return NextResponse.json(await getMailPreferences(email))
  }

  // GET must not unsubscribe (RFC 8058). Prefetchers and mail clients open this URL.
  if (!token || !email) {
    return NextResponse.redirect(`${origin}/unsubscribe`)
  }
  return NextResponse.redirect(`${origin}/unsubscribe?token=${encodeURIComponent(token)}`)
}

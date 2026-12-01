import { NextResponse } from "next/server"
import { HTTP, apiError, readJsonBody } from "../../lib/api-errors"
import { EMAIL_FROM, EMAIL_FROM_NAME, EMAIL_REPLY_TO } from "../../lib/email/brand"
import { brevoFetch } from "../../lib/email/client"
import { escapeHtml, validateContact, type ContactBody } from "../../lib/contact"

/**
 * Public contact form. Emails the team inbox through Brevo with the visitor as reply-to.
 * shortcut: spam defence is a honeypot plus length limits only, add a rate limit if the inbox gets abused.
 */
export async function POST(request: Request) {
  const parsed = await readJsonBody<ContactBody>(request)
  if (!parsed.ok) return parsed.response

  // Bots fill the hidden "website" field. Pretend success so they do not retry.
  if (typeof parsed.data.website === "string" && parsed.data.website.trim()) {
    return NextResponse.json({ sent: true })
  }

  const input = validateContact(parsed.data)
  if (typeof input === "string") return apiError(input, HTTP.BAD_REQUEST)

  const { name, email, topic, message } = input
  try {
    await brevoFetch("/smtp/email", {
      method: "POST",
      body: JSON.stringify({
        sender: { name: EMAIL_FROM_NAME, email: EMAIL_FROM },
        to: [{ email: EMAIL_REPLY_TO, name: EMAIL_FROM_NAME }],
        replyTo: { email, name },
        subject: `[Contact] ${topic} from ${name}`,
        htmlContent: `<p><strong>From</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p><p><strong>Topic</strong> ${escapeHtml(topic)}</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      }),
    })
  } catch (err) {
    console.error("[contact] Send failed:", err)
    return apiError("Couldn't send your message just now. Please try again or email us directly.", HTTP.INTERNAL_SERVER_ERROR)
  }

  return NextResponse.json({ sent: true }, { status: 201 })
}

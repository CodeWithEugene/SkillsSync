import templateIds from "./email/template-ids.json"
import { EMAIL_FROM, EMAIL_FROM_NAME, EMAIL_REPLY_TO } from "./email/brand"
import { emailSpec, resolvedHtml, type EmailKind, type EmailParams } from "./email/catalog"
import { brevoFetch } from "./email/client"
import { isUnsubscribed, unsubscribeApiUrlFor, unsubscribeUrlFor } from "./email/unsubscribe"

type TemplateIds = Partial<Record<EmailKind, number>>

/** Always delivered — account security and payment receipts. */
const REQUIRED_KINDS = new Set<EmailKind>([
  "login",
  "password_reset",
  "otp_code",
  "password_changed",
  "wallet_linked",
  "payment",
  "mail_preferences",
])

export type AuthNotificationType = "signup" | "login"

export async function sendSkillSyncEmail(
  kind: EmailKind,
  toEmail: string,
  params: EmailParams = {},
): Promise<void> {
  if (!toEmail) return
  if (!REQUIRED_KINDS.has(kind) && (await isUnsubscribed(toEmail))) return

  const unsubPage = unsubscribeUrlFor(toEmail)
  const spec = emailSpec(kind, { ...params, unsubscribeUrl: unsubPage })
  const templateId = (templateIds as TemplateIds)[kind]
  const to = [{ email: toEmail, name: params.firstName || toEmail }]
  const merge = {
    firstName: params.firstName || "there",
    filename: params.filename || "your document",
    skillsCount: String(params.skillsCount ?? ""),
    career: params.career || "your target career",
    score: String(params.score ?? ""),
    profileUrl: params.profileUrl || spec.content.ctaUrl,
    title: spec.content.title,
    body: spec.content.body,
    detail: spec.content.detail || "",
    code: spec.content.code || "",
    ctaLabel: spec.content.ctaLabel,
    ctaUrl: spec.content.ctaUrl,
    unsubscribeUrl: unsubPage,
    location: params.location || "",
    device: params.device || "",
    browser: params.browser || "",
    signInContext: params.location || params.device || params.browser ? "1" : "",
  }

  const headers = {
    "List-Unsubscribe": `<${unsubscribeApiUrlFor(toEmail)}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  }

  if (templateId) {
    await brevoFetch("/smtp/email", {
      method: "POST",
      body: JSON.stringify({
        templateId,
        to,
        sender: { name: EMAIL_FROM_NAME, email: EMAIL_FROM },
        replyTo: { email: EMAIL_REPLY_TO, name: EMAIL_FROM_NAME },
        subject: spec.subject,
        params: merge,
        headers,
      }),
    })
    return
  }

  await brevoFetch("/smtp/email", {
    method: "POST",
    body: JSON.stringify({
      sender: { name: EMAIL_FROM_NAME, email: EMAIL_FROM },
      replyTo: { email: EMAIL_REPLY_TO, name: EMAIL_FROM_NAME },
      to,
      subject: spec.subject,
      htmlContent: resolvedHtml(kind, { ...params, unsubscribeUrl: unsubPage }),
      headers,
    }),
  })
}

export async function sendAuthNotification(
  toEmail: string,
  type: AuthNotificationType,
  firstName?: string,
  extra: EmailParams = {},
) {
  await sendSkillSyncEmail(type === "signup" ? "signup" : "login", toEmail, {
    firstName,
    ...extra,
  })
}

/** Fire-and-forget. Never throw into the request path. */
export function notifyEmail(kind: EmailKind, toEmail: string | null | undefined, params: EmailParams = {}) {
  if (!toEmail) return
  void sendSkillSyncEmail(kind, toEmail, params).catch((err) => {
    console.error(`[email] ${kind} failed:`, err)
  })
}

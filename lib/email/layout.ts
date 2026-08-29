import { EMAIL_BRAND, EMAIL_INK, EMAIL_LOGO_URL, EMAIL_SITE } from "./brand"

export type EmailFact = { label: string; value: string }

export type EmailContent = {
  title: string
  body: string
  detail?: string
  code?: string
  facts?: EmailFact[]
  ctaLabel: string
  ctaUrl: string
  firstName?: string
  unsubscribeUrl?: string
}

function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function factRow(label: string, value: string) {
  return `<tr>
                  <td style="padding:10px 0; border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:11px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; text-align:center;">${label}</p>
                    <p style="margin:4px 0 0; color:${EMAIL_INK}; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:1.4; text-align:center;">${value}</p>
                  </td>
                </tr>`
}

function factsBlock(facts: EmailFact[] | undefined, asTemplate: boolean) {
  const tableOpen = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:4px auto 24px; width:100%; max-width:320px;">`
  const tableClose = `</table>`
  if (asTemplate) {
    return `{% if params.signInContext %}${tableOpen}
                {% if params.location %}${factRow("Location", "{{params.location}}")}{% endif %}
                {% if params.device %}${factRow("Device", "{{params.device}}")}{% endif %}
                {% if params.browser %}${factRow("Browser", "{{params.browser}}")}{% endif %}
              ${tableClose}{% endif %}`
  }
  if (!facts?.length) return ""
  return `${tableOpen}
                ${facts.map((fact) => factRow(esc(fact.label), esc(fact.value))).join("\n                ")}
              ${tableClose}`
}

function codeBox(code: string, asTemplate: boolean) {
  const value = asTemplate ? "{{params.code}}" : code
  const inner = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:4px auto 24px;">
                <tr>
                  <td align="center" style="background:#f3f4f6; border:1px solid #e5e7eb; border-radius:12px; padding:22px 28px;">
                    <p style="margin:0 0 8px; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; text-align:center;">Sign-In Code</p>
                    <p style="margin:0; color:${EMAIL_INK}; font-family:Consolas,'Courier New',Courier,monospace; font-size:32px; line-height:1.2; font-weight:700; letter-spacing:0.22em; text-align:center;">${value}</p>
                    <p style="margin:10px 0 0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.4; text-align:center;">Expires in 60 minutes. Type it exactly as shown.</p>
                  </td>
                </tr>
              </table>`
  if (asTemplate) return `{% if params.code %}${inner}{% endif %}`
  return inner
}

/** Table-based, centered HTML that holds up in Gmail / Outlook. */
export function renderEmailHtml(content: EmailContent, escapeText = true) {
  const firstName = escapeText ? esc(content.firstName || "there") : content.firstName || "there"
  const title = escapeText ? esc(content.title) : content.title
  const body = escapeText ? esc(content.body) : content.body
  const ctaLabel = escapeText ? esc(content.ctaLabel) : content.ctaLabel
  const ctaUrl = content.ctaUrl
  const unsubscribeUrl = escapeText
    ? esc(content.unsubscribeUrl || `${EMAIL_SITE}/unsubscribe`)
    : content.unsubscribeUrl || "{{params.unsubscribeUrl}}"
  const asTemplate = !escapeText
  const brevoDetail = asTemplate && content.detail === "{{params.detail}}"
  const detail = content.detail
    ? escapeText
      ? esc(content.detail)
      : content.detail
    : ""
  const detailBlock = brevoDetail
    ? `{% if params.detail %}<p style="margin:0 0 24px; color:#4b5563; font-family:Consolas,'Courier New',Courier,monospace; font-size:14px; line-height:1.6; word-break:break-all; text-align:center;">{{params.detail}}</p>{% endif %}`
    : detail
      ? `<p style="margin:0 0 24px; color:#4b5563; font-family:Consolas,'Courier New',Courier,monospace; font-size:14px; line-height:1.6; word-break:break-all; text-align:center;">${detail}</p>`
      : ""
  const factsHtml = factsBlock(content.facts, asTemplate)
  const brevoCode = asTemplate && content.code === "{{params.code}}"
  const codeBlock = brevoCode
    ? codeBox("", true)
    : content.code
      ? codeBox(escapeText ? esc(content.code) : content.code, false)
      : ""

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; text-align:center;">
  <div style="display:none; font-size:1px; color:#f3f4f6; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden;">${body}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f4f6;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px; max-width:100%; border-collapse:separate; border-spacing:0; background:#ffffff; border-radius:16px;">
          <tr>
            <td align="center" style="padding:36px 32px 12px; background:#ffffff; border-radius:16px 16px 0 0;">
              <img src="${EMAIL_LOGO_URL}" alt="SkillsSync Global" width="240" height="48" style="display:block; margin:0 auto; width:240px; max-width:85%; height:auto; border:0; outline:none; text-decoration:none;" />
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:12px 32px 40px; background:#ffffff; border-radius:0 0 16px 16px;">
              <p style="margin:0 0 20px; color:#111827; font-family:Arial, Helvetica, sans-serif; font-size:16px; text-align:center;">Hi ${firstName},</p>
              <h1 style="margin:0 0 16px; color:${EMAIL_BRAND}; font-family:Arial, Helvetica, sans-serif; font-size:26px; line-height:1.25; font-weight:700; text-align:center;">${title}</h1>
              <p style="margin:0 0 16px; color:#374151; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:1.65; text-align:center;">${body}</p>
              ${factsHtml}
              ${codeBlock}
              ${detailBlock}
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto 0;">
                <tr>
                  <td align="center" style="background:${EMAIL_BRAND}; border-radius:8px;">
                    <a href="${ctaUrl}" style="display:inline-block; padding:14px 28px; color:#ffffff; font-family:Arial, Helvetica, sans-serif; font-size:15px; font-weight:700; text-decoration:none; text-align:center;">${ctaLabel}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <p style="margin:20px 16px 0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.5; text-align:center;">
          SkillsSync Global · <a href="${EMAIL_SITE}" style="color:${EMAIL_BRAND}; text-decoration:none;">skillssync.xyz</a><br>
          You received this because of activity on your SkillsSync account.<br>
          <a href="${unsubscribeUrl}" style="color:${EMAIL_BRAND}; text-decoration:underline;">Unsubscribe</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`
}

#!/usr/bin/env node
/**
 * Create or update SkillsSync transactional templates in Brevo.
 * Auth: BREVO_API_KEY, or `brevo login` (~/.brevo/credentials.json).
 *
 * HTML must stay in sync with src/lib/email/layout.ts (centered, logo, cobalt CTA).
 */
import { readFileSync, writeFileSync } from "fs"
import { homedir } from "os"
import { dirname, join } from "path"
import { fileURLToPath } from "url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
try {
  const { config } = await import("dotenv")
  config({ path: join(root, "..", "client", ".env") })
  config({ path: join(root, "..", "client", ".env.local") })
} catch {
  // dotenv is optional when BREVO_API_KEY is already in the environment
}
const LOGO = "https://www.skillssync.xyz/logo.png"
const FROM_NAME = "SkillsSync Global"
const FROM = "noreply@skillssync.xyz"
const REPLY_TO = "hello@skillssync.xyz"
const BRAND = "#0084FF"
const SITE = "https://www.skillssync.xyz"
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"

const TEMPLATES = [
  { kind: "signup", name: "SkillsSync — Welcome", subject: "Welcome to SkillsSync" },
  { kind: "login", name: "SkillsSync — Sign in", subject: "New Sign-In to SkillsSync" },
  { kind: "onboarding", name: "SkillsSync — Target set", subject: "Your Target Career Is Set" },
  { kind: "payment", name: "SkillsSync — Payment received", subject: "Payment Received — Upload Is Unlocked" },
  { kind: "upload", name: "SkillsSync — Upload received", subject: "We're Reading Your Coursework" },
  { kind: "analysis_complete", name: "SkillsSync — Skills extracted", subject: "Your Skills Are In" },
  { kind: "analysis_failed", name: "SkillsSync — Couldn't read document", subject: "We Couldn't Read That Document" },
  { kind: "readiness", name: "SkillsSync — Readiness score", subject: "Your Score vs Your Target Career" },
  { kind: "newsletter", name: "SkillsSync — Newsletter", subject: "You're on the SkillsSync List" },
  { kind: "career_updated", name: "SkillsSync — Career updated", subject: "Now Scoring Against Your Target Career" },
  { kind: "profile_public", name: "SkillsSync — Profile is public", subject: "Your SkillsSync Profile Is Public" },
  { kind: "profile_private", name: "SkillsSync — Profile is private", subject: "Your SkillsSync Profile Is Private Again" },
  { kind: "job_match", name: "SkillsSync — Job match", subject: "Job Match Results" },
  { kind: "course_added", name: "SkillsSync — Course added", subject: "A Course Is on Your Plan" },
  { kind: "course_completed", name: "SkillsSync — Course completed", subject: "You Marked a Course Complete" },
  { kind: "onchain_recorded", name: "SkillsSync — Recorded on Base", subject: "Your Skills Are on Base" },
  { kind: "wallet_linked", name: "SkillsSync — Wallet linked", subject: "A Wallet Was Linked to SkillsSync" },
  { kind: "document_deleted", name: "SkillsSync — Document deleted", subject: "A Document Was Deleted from SkillsSync" },
  { kind: "password_changed", name: "SkillsSync — Password changed", subject: "Your SkillsSync Password Was Changed" },
  { kind: "password_reset", name: "SkillsSync — Reset password", subject: "Reset Your SkillsSync Password" },
  { kind: "otp_code", name: "SkillsSync — Sign-in code", subject: "Your SkillsSync Sign-In Code" },
]

const HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{params.title}}</title>
</head>
<body style="margin:0; padding:0; background:#f3f4f6; text-align:center;">
  <div style="display:none; font-size:1px; color:#f3f4f6; line-height:1px; max-height:0; max-width:0; opacity:0; overflow:hidden;">{{params.body}}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f4f6;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0" border="0" style="width:560px; max-width:100%; border-collapse:separate; border-spacing:0; background:#ffffff; border-radius:16px;">
          <tr>
            <td align="center" style="padding:36px 32px 12px; background:#ffffff; border-radius:16px 16px 0 0;">
              <img src="${LOGO}" alt="SkillsSync Global" width="240" height="48" style="display:block; margin:0 auto; width:240px; max-width:85%; height:auto; border:0; outline:none; text-decoration:none;" />
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:12px 32px 40px; background:#ffffff; border-radius:0 0 16px 16px;">
              <p style="margin:0 0 20px; color:#111827; font-family:Arial, Helvetica, sans-serif; font-size:16px; text-align:center;">Hi {{params.firstName}},</p>
              <h1 style="margin:0 0 16px; color:${BRAND}; font-family:Arial, Helvetica, sans-serif; font-size:26px; line-height:1.25; font-weight:700; text-align:center;">{{params.title}}</h1>
              <p style="margin:0 0 16px; color:#374151; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:1.65; text-align:center;">{{params.body}}</p>
              {% if params.signInContext %}<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:4px auto 24px; width:100%; max-width:320px;">
                {% if params.location %}<tr>
                  <td style="padding:10px 0; border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:11px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; text-align:center;">Location</p>
                    <p style="margin:4px 0 0; color:#010205; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:1.4; text-align:center;">{{params.location}}</p>
                  </td>
                </tr>{% endif %}
                {% if params.device %}<tr>
                  <td style="padding:10px 0; border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:11px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; text-align:center;">Device</p>
                    <p style="margin:4px 0 0; color:#010205; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:1.4; text-align:center;">{{params.device}}</p>
                  </td>
                </tr>{% endif %}
                {% if params.browser %}<tr>
                  <td style="padding:10px 0; border-bottom:1px solid #e5e7eb;">
                    <p style="margin:0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:11px; font-weight:700; letter-spacing:0.14em; text-transform:uppercase; text-align:center;">Browser</p>
                    <p style="margin:4px 0 0; color:#010205; font-family:Arial, Helvetica, sans-serif; font-size:15px; line-height:1.4; text-align:center;">{{params.browser}}</p>
                  </td>
                </tr>{% endif %}
              </table>{% endif %}
              {% if params.code %}<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:4px auto 24px;">
                <tr>
                  <td align="center" style="background:#f3f4f6; border:1px solid #e5e7eb; border-radius:12px; padding:22px 28px;">
                    <p style="margin:0 0 8px; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:11px; font-weight:700; letter-spacing:0.16em; text-transform:uppercase; text-align:center;">Sign-In Code</p>
                    <p style="margin:0; color:#010205; font-family:Consolas,'Courier New',Courier,monospace; font-size:32px; line-height:1.2; font-weight:700; letter-spacing:0.22em; text-align:center;">{{params.code}}</p>
                    <p style="margin:10px 0 0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.4; text-align:center;">Expires in 60 minutes. Type it exactly as shown.</p>
                  </td>
                </tr>
              </table>{% endif %}
              {% if params.detail %}<p style="margin:0 0 24px; color:#4b5563; font-family:Consolas,'Courier New',Courier,monospace; font-size:14px; line-height:1.6; word-break:break-all; text-align:center;">{{params.detail}}</p>{% endif %}
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto 0;">
                <tr>
                  <td align="center" style="background:${BRAND}; border-radius:8px;">
                    <a href="{{params.ctaUrl}}" style="display:inline-block; padding:14px 28px; color:#ffffff; font-family:Arial, Helvetica, sans-serif; font-size:15px; font-weight:700; text-decoration:none; text-align:center;">{{params.ctaLabel}}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
        <p style="margin:20px 16px 0; color:#6b7280; font-family:Arial, Helvetica, sans-serif; font-size:12px; line-height:1.5; text-align:center;">
          SkillsSync Global · <a href="${SITE}" style="color:${BRAND}; text-decoration:none;">skillssync.xyz</a><br>
          You received this because of activity on your SkillsSync account.<br>
          <a href="{{params.unsubscribeUrl}}" style="color:${BRAND}; text-decoration:underline;">Unsubscribe</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`

function credPath() {
  return join(homedir(), ".brevo", "credentials.json")
}

async function refreshCliToken() {
  const cred = JSON.parse(readFileSync(credPath(), "utf8"))
  const refresh = cred?.auth?.refreshToken
  const expiresAt = cred?.auth?.expiresAt ?? 0
  if (!refresh) return cred
  if (cred?.auth?.accessToken && expiresAt > Date.now() + 60_000) return cred
  const res = await fetch("https://oauth-cli.brevo.com/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
  })
  if (!res.ok) return cred
  const body = await res.json()
  if (!body?.access_token) return cred
  cred.auth = {
    ...cred.auth,
    kind: "oauth",
    accessToken: body.access_token,
    refreshToken: body.refresh_token || refresh,
    expiresAt: Date.now() + body.expires_in * 1000,
    tokenType: body.token_type || "Bearer",
  }
  writeFileSync(credPath(), JSON.stringify(cred, null, 2), { mode: 0o600 })
  return cred
}

function authHeaders(cred) {
  const key = process.env.BREVO_API_KEY?.trim()
  const headers = {
    accept: "application/json",
    "content-type": "application/json",
    "User-Agent": UA,
  }
  if (key) return { ...headers, "api-key": key }
  const token = cred?.auth?.accessToken
  if (!token) throw new Error("Missing BREVO_API_KEY and brevo CLI login")
  return { ...headers, Authorization: `Bearer ${token}` }
}

async function api(path, init = {}) {
  const cred = await refreshCliToken()
  const res = await fetch(`https://api.brevo.com/v3${path}`, {
    ...init,
    headers: { ...authHeaders(cred), ...(init.headers ?? {}) },
  })
  const text = await res.text()
  const json = text ? JSON.parse(text) : null
  if (!res.ok) {
    throw new Error(`Brevo ${path} ${res.status}: ${text.slice(0, 500)}`)
  }
  return json
}

async function listTemplates() {
  const out = []
  for (const status of [true, false]) {
    const data = await api(`/smtp/templates?templateStatus=${status}&limit=100&offset=0`)
    const templates = data?.templates ?? data?.items ?? []
    if (Array.isArray(templates)) out.push(...templates)
  }
  return out
}

async function main() {
  const existing = await listTemplates()
  const byName = new Map(existing.map((t) => [t.name, t]))
  const ids = {}

  for (const t of TEMPLATES) {
    const payload = {
      sender: { name: FROM_NAME, email: FROM },
      templateName: t.name,
      subject: t.subject,
      htmlContent: HTML,
      isActive: true,
      replyTo: REPLY_TO,
      tag: "skillssync-transactional",
    }
    const found = byName.get(t.name)
    if (found?.id) {
      await api(`/smtp/templates/${found.id}`, { method: "PUT", body: JSON.stringify(payload) })
      ids[t.kind] = found.id
      console.log("updated", t.kind, found.id, t.name)
    } else {
      const created = await api("/smtp/templates", { method: "POST", body: JSON.stringify(payload) })
      if (!created?.id) throw new Error(`No id for ${t.kind}: ${JSON.stringify(created)}`)
      ids[t.kind] = created.id
      console.log("created", t.kind, created.id, t.name)
    }
  }

  const dest = join(root, "src/lib/email/template-ids.json")
  writeFileSync(dest, `${JSON.stringify(ids, null, 2)}\n`)
  console.log("wrote", dest)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

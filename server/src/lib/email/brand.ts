export const EMAIL_LOGO_URL = "https://www.skillssync.xyz/logo.png"
export const EMAIL_FROM_NAME = "SkillsSync Global"
export const EMAIL_FROM = "noreply@skillssync.xyz"
export const EMAIL_REPLY_TO = "hello@skillssync.xyz"
/** Where contact form messages are delivered, for every topic. */
export const CONTACT_INBOX = "eugene@skillssync.xyz"
export const EMAIL_SITE = "https://www.skillssync.xyz"
export const EMAIL_BRAND = "#0084FF"
export const EMAIL_INK = "#010205"

function publicOrigin(raw: string | undefined): string | null {
  if (!raw) return null
  try {
    const url = new URL(raw)
    const host = url.hostname
    if (host === "localhost" || host === "127.0.0.1") return null
    // Leftover *.vercel.app aliases 404 as DEPLOYMENT_NOT_FOUND once that deploy is gone.
    if (host.endsWith(".vercel.app")) return null
    return url.origin
  } catch {
    return null
  }
}

export function appUrl() {
  return publicOrigin(process.env.NEXT_PUBLIC_APP_URL) ?? EMAIL_SITE
}

export function displayFirstName(
  meta: Record<string, unknown> | undefined,
  email: string | null | undefined,
) {
  const fromMeta = typeof meta?.first_name === "string" ? meta.first_name.trim() : ""
  if (fromMeta) return fromMeta
  const local = email?.split("@")[0]?.trim()
  return local || "there"
}

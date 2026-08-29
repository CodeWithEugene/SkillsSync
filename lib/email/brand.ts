export const EMAIL_LOGO_URL = "https://www.skillssync.xyz/logo.png"
export const EMAIL_FROM_NAME = "SkillsSync Global"
export const EMAIL_FROM = "noreply@skillssync.xyz"
export const EMAIL_REPLY_TO = "hello@skillssync.xyz"
export const EMAIL_SITE = "https://www.skillssync.xyz"
export const EMAIL_BRAND = "#0084FF"
export const EMAIL_INK = "#010205"

export function appUrl() {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "")
  if (raw && !raw.includes("localhost")) return raw
  return EMAIL_SITE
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

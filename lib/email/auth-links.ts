import { createAdminClient } from "@/lib/supabase/admin"
import { appUrl, displayFirstName } from "@/lib/email/brand"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_EMAIL_LENGTH = 254

export function isValidEmailAddress(email: string) {
  return EMAIL_RE.test(email) && email.length <= MAX_EMAIL_LENGTH
}

/** Only our site (or local dev) may be used as a post-auth redirect. */
export function safeAppOrigin(request: Request) {
  const raw = request.headers.get("origin") || ""
  try {
    const url = new URL(raw)
    const host = url.hostname
    if (host === "localhost" || host === "127.0.0.1") {
      return `${url.protocol}//${url.host}`
    }
    if (host === "skillssync.xyz" || host.endsWith(".skillssync.xyz")) {
      return `${url.protocol}//${url.host}`
    }
  } catch {
    // Fall through to the configured app URL.
  }
  return appUrl()
}

export function recoveryUrl(origin: string, hashedToken: string) {
  const params = new URLSearchParams({
    token_hash: hashedToken,
    type: "recovery",
  })
  return `${origin}/auth/callback?${params.toString()}`
}

export function magicLinkUrl(origin: string, hashedToken: string) {
  const params = new URLSearchParams({
    token_hash: hashedToken,
    type: "magiclink",
  })
  return `${origin}/auth/callback?${params.toString()}`
}

export async function generateAuthEmailLink(
  type: "recovery" | "magiclink",
  email: string,
  redirectTo: string,
) {
  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.generateLink({
    type,
    email,
    options: { redirectTo },
  })
  if (error) throw error
  const hashedToken = data?.properties?.hashed_token
  if (!hashedToken) return null
  return {
    hashedToken,
    emailOtp: data.properties.email_otp || "",
    firstName: displayFirstName(
      data.user?.user_metadata as Record<string, unknown> | undefined,
      email,
    ),
  }
}

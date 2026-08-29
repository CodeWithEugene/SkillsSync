import { createHmac } from "crypto"
import { appUrl } from "./brand"
import { createAdminClient } from "@/lib/supabase/admin"
import { isUniqueViolation } from "@/lib/api-errors"
import { brevoFetch } from "./client"

const LIST_NAME = "SkillsSync Newsletter"

function signingSecret() {
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.BREVO_API_KEY ||
    "skillssync-unsubscribe"
  )
}

export function unsubscribeToken(email: string) {
  const normalized = email.trim().toLowerCase()
  const sig = createHmac("sha256", signingSecret()).update(normalized).digest("hex").slice(0, 32)
  return Buffer.from(JSON.stringify({ e: normalized, s: sig })).toString("base64url")
}

export function emailFromUnsubscribeToken(token: string): string | null {
  try {
    const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as {
      e?: unknown
      s?: unknown
    }
    if (typeof parsed.e !== "string" || typeof parsed.s !== "string") return null
    const expected = createHmac("sha256", signingSecret()).update(parsed.e).digest("hex").slice(0, 32)
    if (parsed.s !== expected) return null
    return parsed.e
  } catch {
    return null
  }
}

export function unsubscribeUrlFor(email: string) {
  return `${appUrl()}/unsubscribe?token=${encodeURIComponent(unsubscribeToken(email))}`
}

export function unsubscribeApiUrlFor(email: string) {
  return `${appUrl()}/api/email/unsubscribe?token=${encodeURIComponent(unsubscribeToken(email))}`
}

export function maskEmail(email: string) {
  const [local, domain] = email.split("@")
  if (!local || !domain) return email
  const keep = local.length <= 1 ? local : local.slice(0, 2)
  return `${keep}•••@${domain}`
}

export type MailPreferences = {
  masked: string
  unsubscribed: boolean
  newsletter: boolean
}

export async function getMailPreferences(email: string): Promise<MailPreferences> {
  const normalized = email.trim().toLowerCase()
  const unsubscribed = await isUnsubscribed(normalized)
  let newsletter = false
  try {
    const admin = createAdminClient()
    const { data } = await admin
      .from("newsletter_subscribers")
      .select("email")
      .eq("email", normalized)
      .maybeSingle()
    newsletter = Boolean(data?.email)
  } catch {
    newsletter = false
  }
  return { masked: maskEmail(normalized), unsubscribed, newsletter }
}

export async function isUnsubscribed(email: string): Promise<boolean> {
  try {
    const admin = createAdminClient()
    const { data } = await admin
      .from("email_unsubscribes")
      .select("email")
      .eq("email", email.trim().toLowerCase())
      .maybeSingle()
    return Boolean(data?.email)
  } catch {
    return false
  }
}

async function newsletterListId(): Promise<number | null> {
  const fromEnv = Number(process.env.BREVO_NEWSLETTER_LIST_ID)
  if (Number.isFinite(fromEnv) && fromEnv > 0) return fromEnv
  const data = (await brevoFetch("/contacts/lists?limit=50&offset=0")) as {
    lists?: Array<{ id: number; name: string }>
  }
  return data.lists?.find((list) => list.name === LIST_NAME)?.id ?? null
}

function alreadyGone(err: unknown) {
  const msg = err instanceof Error ? err.message : ""
  return msg.includes("already removed") || msg.includes("does not exist")
}

function syncBrevoList(normalized: string, on: boolean) {
  void (async () => {
    try {
      if (on) {
        const { addNewsletterContact } = await import("./newsletter")
        await addNewsletterContact(normalized)
        return
      }
      const listId = await newsletterListId()
      if (!listId) return
      await brevoFetch(`/contacts/lists/${listId}/contacts/remove`, {
        method: "POST",
        body: JSON.stringify({ emails: [normalized] }),
      })
    } catch (err) {
      if (!on && alreadyGone(err)) return
      console.error(`[email] Brevo newsletter ${on ? "add" : "remove"} failed:`, err)
    }
  })()
}

export async function setNewsletterSubscription(email: string, on: boolean): Promise<void> {
  const normalized = email.trim().toLowerCase()
  const admin = createAdminClient()
  if (on) {
    const { error } = await admin
      .from("newsletter_subscribers")
      .insert({ email: normalized, source: "unsubscribe-page" })
    if (error && !isUniqueViolation(error)) {
      console.error("[email] newsletter insert failed:", error)
    }
    syncBrevoList(normalized, true)
    return
  }
  await admin.from("newsletter_subscribers").delete().eq("email", normalized)
  syncBrevoList(normalized, false)
}

export async function recordUnsubscribe(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase()
  const admin = createAdminClient()
  await admin.from("email_unsubscribes").upsert({ email: normalized }, { onConflict: "email" })
  await setNewsletterSubscription(normalized, false)
}

export async function clearUnsubscribe(email: string): Promise<void> {
  const admin = createAdminClient()
  await admin.from("email_unsubscribes").delete().eq("email", email.trim().toLowerCase())
}

export async function recordResubscribe(
  email: string,
  opts: { newsletter?: boolean } = {},
): Promise<void> {
  const normalized = email.trim().toLowerCase()
  await clearUnsubscribe(normalized)
  if (opts.newsletter) await setNewsletterSubscription(normalized, true)
}

import type { User } from "@supabase/supabase-js"
import { notifyEmail } from "@/lib/email"
import { appUrl, displayFirstName } from "@/lib/email/brand"
import type { EmailKind, EmailParams } from "@/lib/email/catalog"
import { createAdminClient } from "@/lib/supabase/admin"

export function notifyUser(kind: EmailKind, user: User, extra: EmailParams = {}) {
  notifyEmail(kind, user.email, {
    firstName: displayFirstName(user.user_metadata, user.email),
    ...extra,
  })
}

export async function notifyPaymentIfNew(reference: string, newlyCompleted: boolean) {
  if (!newlyCompleted) return
  try {
    const admin = createAdminClient()
    const { data: payment } = await admin
      .from("upload_payments")
      .select("user_id")
      .eq("reference", reference)
      .maybeSingle()
    if (!payment?.user_id) return
    const { data } = await admin.auth.admin.getUserById(payment.user_id)
    if (data.user) notifyUser("payment", data.user)
  } catch (err) {
    console.error("[email] payment notify failed:", err)
  }
}

export function publicProfileUrl(userId: string) {
  return `${appUrl()}/p/${userId}`
}

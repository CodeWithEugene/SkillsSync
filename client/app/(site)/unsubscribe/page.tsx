import { UnsubscribeClient } from "@/components/email/unsubscribe-client"
import {
  emailFromUnsubscribeToken,
  getMailPreferences,
} from "@server/lib/email/unsubscribe"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Email Preferences",
  description: "Stop optional SkillsSync mail, or turn it back on. Sign-in, password, and payment emails still send.",
  robots: { index: false, follow: false },
}

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token = "" } = await searchParams
  const email = token ? emailFromUnsubscribeToken(token) : null
  const initial = email ? await getMailPreferences(email) : null

  return (
    <main className="landing-shell flex min-h-[calc(100svh-4rem)] flex-col py-10 sm:py-14">
      <UnsubscribeClient token={token} tokenValid={Boolean(email)} initial={initial} />
    </main>
  )
}

import Link from "next/link"
import Image from "next/image"
import { ThemeToggle } from "@/components/theme-toggle"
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
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="SkillSync"
              width={595}
              height={118}
              priority
              className="h-9 w-auto max-w-[200px] object-contain object-left"
            />
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 px-5 sm:px-8 py-10 sm:py-16">
        <div className="mx-auto max-w-2xl">
          <UnsubscribeClient token={token} tokenValid={Boolean(email)} initial={initial} />
        </div>
      </main>
    </div>
  )
}

import Link from "next/link"
import { ArrowUpRight, Home } from "lucide-react"
import type { Metadata } from "next"
import { LandingNav } from "@/components/landing/landing-nav"
import { LandingFooter } from "@/components/landing/landing-footer"

export const metadata: Metadata = { title: "Page Not Found", robots: { index: false } }

/**
 * Rendered — with a real HTTP 404 status — whenever a URL doesn't match a route,
 * or when a page calls `notFound()` (e.g. a public profile that doesn't exist or
 * isn't shared). Without this file Next.js falls back to its unstyled default.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <LandingNav />
      <div className="flex-1 pt-14 sm:pt-16">
        <NotFoundMain />
      </div>
      <LandingFooter year={new Date().getFullYear()} />
    </div>
  )
}

// Also used by app/(site)/not-found.tsx, where the site layout already draws the navbar and footer.
export function NotFoundMain() {
  return (
      <main className="landing-shell flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center py-16 text-center">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Error 404</p>
        <h1 className="mx-auto mt-3 max-w-[20ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
          This Page Doesn&rsquo;t Exist.
        </h1>
        <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">
          The link may be broken, or the page may have been moved. If you were looking at someone&rsquo;s skills profile,
          they may have turned off public sharing.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="pill pill-ink px-6 py-3 text-sm leading-5 font-bold">
            <Home aria-hidden="true" className="size-4" /> Back to Home
          </Link>
          <Link href="/dashboard" className="pill pill-outline px-6 py-3 text-sm leading-5 font-bold hover:border-brand-blue">
            Go to Dashboard <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </main>
  )
}

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, Home } from "lucide-react"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Page not found" }

/**
 * Rendered — with a real HTTP 404 status — whenever a URL doesn't match a route,
 * or when a page calls `notFound()` (e.g. a public profile that doesn't exist or
 * isn't shared). Without this file Next.js falls back to its unstyled default.
 */
export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground px-5 py-16">
      <div className="w-full max-w-lg space-y-6">
        <p className="editorial-eyebrow">Error 404</p>

        <h1 className="display-serif text-4xl sm:text-5xl leading-[0.95] tracking-tight">
          This page doesn&rsquo;t <span className="italic font-light text-primary">exist</span>.
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground">
          The link may be broken, or the page may have been moved. If you were
          looking at someone&rsquo;s skill profile, they may have turned off public
          sharing.
        </p>

        <div className="editorial-rule" />

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild>
            <Link href="/" className="gap-2">
              <Home className="size-4" />
              Back to home
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/dashboard" className="gap-2">
              Go to dashboard
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}

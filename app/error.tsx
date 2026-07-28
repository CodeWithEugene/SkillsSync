"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, RotateCcw } from "lucide-react"

/**
 * Error boundary for the whole app. Next.js renders this (with a 500 status on
 * the server) when a page or layout throws while rendering, instead of showing
 * a blank screen or a raw stack trace.
 *
 * `reset()` re-runs the failed render — enough to recover from a transient
 * database or network blip without a full page reload.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Server-thrown errors arrive here with their message stripped and only a
    // `digest` to correlate against the server logs — so log what we do have.
    console.error("[skillsync] Unhandled error:", error)
  }, [error])

  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground px-5 py-16">
      <div className="w-full max-w-lg space-y-6">
        <p className="editorial-eyebrow">Error 500</p>

        <h1 className="display-serif text-4xl sm:text-5xl leading-[0.95] tracking-tight">
          Something broke on <span className="italic font-light text-primary">our end</span>.
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground">
          This wasn&rsquo;t your fault. Try again — if it keeps happening, come back
          in a few minutes while we look into it.
        </p>

        {error.digest && (
          <p className="font-mono text-[11px] text-muted-foreground/70 break-all">
            Reference: {error.digest}
          </p>
        )}

        <div className="editorial-rule" />

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={reset} className="gap-2">
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Button asChild variant="ghost">
            <Link href="/" className="gap-2">
              <Home className="size-4" />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}

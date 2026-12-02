"use client"

import { useEffect } from "react"
import Link from "next/link"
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
    <main className="landing-shell flex min-h-screen flex-col items-center justify-center bg-background py-16 text-center font-sans text-foreground">
      <div className="flex flex-col items-center">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Error 500</p>

        <h1 className="mx-auto mt-3 max-w-[20ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
          Something Broke On Our End.
        </h1>

        <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">
          This wasn&rsquo;t your fault. Try again — if it keeps happening, come back
          in a few minutes while we look into it.
        </p>

        {error.digest && (
          <p className="mt-3 font-mono text-xs text-landing-muted break-all">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="pill pill-ink px-6 py-3 text-sm leading-5 font-bold">
            <RotateCcw aria-hidden="true" className="size-4" /> Try Again
          </button>
          <Link href="/" className="pill pill-outline px-6 py-3 text-sm leading-5 font-bold hover:border-brand-blue">
            <Home aria-hidden="true" className="size-4" /> Back to Home
          </Link>
        </div>
      </div>
    </main>
  )
}

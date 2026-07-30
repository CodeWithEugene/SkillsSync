"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowRight, Loader2 } from "lucide-react"

// Mirrors the check in app/api/newsletter/route.ts so the user gets instant
// feedback; the server remains the authority.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; message: string }
  | { state: "error"; message: string }

export function NewsletterForm() {
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<Status>({ state: "idle" })

  const isSubmitting = status.state === "submitting"
  const isInvalid = status.state === "error"

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    // Guard against a second submit while one is in flight.
    if (isSubmitting) return

    const trimmed = email.trim()
    if (!trimmed) {
      setStatus({ state: "error", message: "Please enter your email address." })
      return
    }
    if (!EMAIL_RE.test(trimmed)) {
      setStatus({
        state: "error",
        message: "That doesn't look like a valid email address.",
      })
      return
    }

    setStatus({ state: "submitting" })

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setStatus({
          state: "error",
          message:
            (data as { error?: string }).error ??
            "Couldn't subscribe you just now. Please try again.",
        })
        return
      }

      setEmail("")
      setStatus({
        state: "success",
        message: (data as { alreadySubscribed?: boolean }).alreadySubscribed
          ? "You're already on the list — nothing more to do."
          : "You're subscribed. Watch your inbox.",
      })
    } catch {
      // Offline, DNS failure, request aborted — never reported as success.
      setStatus({
        state: "error",
        message: "Network error. Check your connection and try again.",
      })
    }
  }

  return (
    <div className="max-w-sm mx-auto lg:mx-0">
      <h3 className="text-sm font-jakarta font-bold mb-2.5">Stay In The Loop</h3>
      <form className="flex items-center gap-2" onSubmit={handleSubmit} noValidate>
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            // Clear a stale message as soon as the user starts correcting it.
            if (status.state !== "idle") setStatus({ state: "idle" })
          }}
          disabled={isSubmitting}
          required
          aria-invalid={isInvalid}
          aria-describedby="footer-email-status footer-email-consent"
          className="flex-1 min-w-0 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#007AFF] transition-colors disabled:opacity-60"
        />
        <button
          type="submit"
          aria-label="Subscribe to the newsletter"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center size-[42px] shrink-0 rounded-full bg-[#007AFF] text-white hover:bg-[#0070e0] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-60 disabled:pointer-events-none"
        >
          {isSubmitting ? (
            <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-5" aria-hidden="true" />
          )}
        </button>
      </form>

      {/* Consent notice at the point of collection, linking to the notice that
          explains what we do with the address. */}
      <p id="footer-email-consent" className="mt-2 text-xs text-white/50 leading-relaxed">
        By subscribing you agree to receive occasional emails about SkillSync. We
        store only your address and you can unsubscribe at any time — see our{" "}
        <Link
          href="/privacy"
          className="text-white/70 underline decoration-white/30 hover:decoration-white underline-offset-4"
        >
          Privacy Policy
        </Link>
        .
      </p>

      {/* Announced to screen readers as it changes. Always rendered so the live
          region exists before the first message lands. */}
      <p
        id="footer-email-status"
        role="status"
        aria-live="polite"
        className={
          status.state === "error"
            ? "mt-2 text-xs text-red-300"
            : status.state === "success"
              ? "mt-2 text-xs text-emerald-300"
              : "sr-only"
        }
      >
        {status.state === "submitting"
          ? "Subscribing…"
          : status.state === "success" || status.state === "error"
            ? status.message
            : ""}
      </p>
    </div>
  )
}

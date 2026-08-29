"use client"

import Link from "next/link"
import { useState } from "react"
import { Loader2 } from "lucide-react"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Status =
  | { state: "idle" }
  | { state: "submitting" }
  | { state: "success"; message: string }
  | { state: "error"; message: string }

type Props = {
  defaultEmail?: string
  variant?: "landing" | "account"
  source?: "landing-footer" | "you"
}

export function NewsletterForm({
  defaultEmail = "",
  variant = "landing",
  source = "landing-footer",
}: Props) {
  const [email, setEmail] = useState(defaultEmail)
  const [status, setStatus] = useState<Status>({ state: "idle" })
  const isAccount = variant === "account"
  const lockedEmail = isAccount && Boolean(defaultEmail)
  const isSubmitting = status.state === "submitting"
  const isInvalid = status.state === "error"

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmed = (lockedEmail ? defaultEmail : email).trim()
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
        body: JSON.stringify({ email: trimmed, source }),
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

      if (!lockedEmail) setEmail("")
      setStatus({
        state: "success",
        message: (data as { alreadySubscribed?: boolean }).alreadySubscribed
          ? "You're already on the list."
          : "You're subscribed. Check your inbox.",
      })
    } catch {
      setStatus({
        state: "error",
        message: "Network error. Check your connection and try again.",
      })
    }
  }

  const inputClass = isAccount
    ? "flex-1 min-w-0 rounded-full border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors disabled:opacity-60"
    : "flex-1 min-w-0 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#007AFF] transition-colors disabled:opacity-60"

  const buttonClass = isAccount
    ? "inline-flex items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold capitalize text-primary-foreground hover:bg-primary/90 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60 disabled:pointer-events-none"
    : "inline-flex items-center justify-center rounded-full bg-[#007AFF] px-4 py-2.5 text-sm font-semibold capitalize text-white hover:bg-[#0070e0] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-60 disabled:pointer-events-none"

  return (
    <div className={isAccount ? "space-y-2" : "max-w-sm mx-auto lg:mx-0"}>
      {!isAccount && (
        <h3 className="text-sm font-sans font-bold mb-2.5">Stay in the Loop</h3>
      )}
      <form className="flex items-center gap-2" onSubmit={handleSubmit} noValidate>
        {lockedEmail ? (
          <p className="flex-1 min-w-0 text-sm text-muted-foreground truncate">{defaultEmail}</p>
        ) : (
          <>
            <label htmlFor={isAccount ? "you-email" : "footer-email"} className="sr-only">
              Email address
            </label>
            <input
              id={isAccount ? "you-email" : "footer-email"}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (status.state !== "idle") setStatus({ state: "idle" })
              }}
              disabled={isSubmitting}
              required
              aria-invalid={isInvalid}
              aria-describedby={isAccount ? "you-email-status" : "footer-email-status footer-email-consent"}
              className={inputClass}
            />
          </>
        )}
        <button type="submit" disabled={isSubmitting} className={buttonClass}>
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span className="sr-only">Subscribing</span>
            </>
          ) : (
            "Subscribe"
          )}
        </button>
      </form>

      {!isAccount && (
        <p id="footer-email-consent" className="mt-2 text-xs text-white/50 leading-relaxed">
          By subscribing you agree to receive occasional emails about SkillsSync. We
          store your address with our email provider so we can send the list, and you can unsubscribe at any time — see our{" "}
          <Link
            href="/privacy"
            className="text-white/70 underline decoration-white/30 hover:decoration-white underline-offset-4"
          >
            Privacy Policy
          </Link>
          .
        </p>
      )}

      <p
        id={isAccount ? "you-email-status" : "footer-email-status"}
        role="status"
        aria-live="polite"
        className={
          status.state === "error"
            ? isAccount
              ? "mt-2 text-xs text-destructive"
              : "mt-2 text-xs text-red-300"
            : status.state === "success"
              ? isAccount
                ? "mt-2 text-xs text-emerald-700"
                : "mt-2 text-xs text-emerald-300"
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

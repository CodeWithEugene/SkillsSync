"use client"

import { useState } from "react"
import { Loader2, Send } from "lucide-react"
import { CONTACT_TOPICS, validateContact } from "@server/lib/contact"

type Status = { state: "idle" | "sending" } | { state: "sent" } | { state: "error"; message: string }

const FIELD =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-landing-muted focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30 disabled:opacity-60"
const LABEL = "mb-1.5 block text-sm font-semibold"

export function ContactForm({ defaultTopic = "" }: { defaultTopic?: string }) {
  const [status, setStatus] = useState<Status>({ state: "idle" })
  const sending = status.state === "sending"

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const body = Object.fromEntries(new FormData(form))

    // Same checks as the server, so most mistakes show without a round trip.
    const checked = validateContact(body)
    if (typeof checked === "string" && !body.website) {
      setStatus({ state: "error", message: checked })
      return
    }

    setStatus({ state: "sending" })
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string }
        setStatus({ state: "error", message: data.error ?? "Couldn't send your message. Please try again." })
        return
      }
      form.reset()
      setStatus({ state: "sent" })
    } catch {
      setStatus({ state: "error", message: "Couldn't reach the server. Check your connection and try again." })
    }
  }

  const invalid = status.state === "error"

  return (
    <form onSubmit={onSubmit} noValidate aria-describedby="contact-status" className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="contact-name" className={LABEL}>Your name</label>
        <input id="contact-name" name="name" autoComplete="name" required maxLength={100} disabled={sending} className={FIELD} />
      </div>
      <div>
        <label htmlFor="contact-email" className={LABEL}>Email address</label>
        <input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={sending} className={FIELD} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-topic" className={LABEL}>Topic</label>
        <select id="contact-topic" name="topic" required defaultValue={defaultTopic} disabled={sending} className={FIELD}>
          <option value="" disabled>Choose a topic</option>
          {CONTACT_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className={LABEL}>Message</label>
        <textarea id="contact-message" name="message" required minLength={10} maxLength={5000} rows={6} disabled={sending} className={`${FIELD} resize-y`} />
      </div>

      {/* Honeypot. Hidden from people and screen readers, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p id="contact-status" role="status" aria-live="polite" className={invalid ? "text-sm text-destructive" : "text-sm text-landing-muted"}>
          {status.state === "sent" && "Thanks, your message is on its way. We will reply by email."}
          {status.state === "error" && status.message}
          {status.state === "idle" && "We usually reply within two working days."}
        </p>
        <button type="submit" disabled={sending} className="pill pill-ink px-6 py-3 text-sm leading-5 font-bold disabled:opacity-60">
          {sending ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <Send aria-hidden="true" className="size-4" />}
          {sending ? "Sending" : "Send Message"}
        </button>
      </div>
    </form>
  )
}

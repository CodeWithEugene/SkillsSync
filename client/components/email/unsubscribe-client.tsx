"use client"

import { useState } from "react"
import Link from "next/link"
import type { MailPreferences } from "@server/lib/email/unsubscribe"
import { Loader2 } from "lucide-react"

const FIELD =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-landing-muted focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30 disabled:opacity-60"
const PRIMARY = "pill pill-ink px-6 py-3 text-sm leading-5 font-bold disabled:opacity-60"
const SECONDARY = "pill pill-outline px-6 py-3 text-sm leading-5 font-bold hover:border-brand-blue disabled:opacity-60"

const STOP = [
  { title: "Newsletter", body: "Occasional notes from SkillsSync. Not a daily drip." },
  { title: "Uploads and Scores", body: "Document received, skills extracted, readiness score, failed reads." },
  { title: "Account on the Product", body: "Career changed, profile public or private, job match, courses, on-chain, wallet, deleted documents." },
]

const KEEP = [
  { title: "Sign-In Codes", body: "One-time codes and magic links so you can get into the account." },
  { title: "Password Mail", body: "Reset links and a notice if the password changes." },
  { title: "Payment Receipts", body: "The 20 KES M-PESA confirmation when an upload is unlocked." },
]

type Props = {
  token: string
  tokenValid: boolean
  initial: MailPreferences | null
}

export function UnsubscribeClient({ token, tokenValid, initial }: Props) {
  const [email, setEmail] = useState("")
  const [prefs, setPrefs] = useState<MailPreferences | null>(initial)
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle")
  const [message, setMessage] = useState<string | null>(
    token && !tokenValid
      ? "That unsubscribe link is invalid or expired. Request a new one below."
      : null,
  )
  const [done, setDone] = useState<"unsubscribed" | "resubscribed" | "link_sent" | null>(
    initial?.unsubscribed ? "unsubscribed" : null,
  )

  const masked = prefs?.masked
  const unsubscribed = prefs?.unsubscribed ?? done === "unsubscribed"
  const optionalOff = unsubscribed && done !== "resubscribed"
  const busy = status === "submitting"

  async function post(body: Record<string, unknown>) {
    setStatus("submitting")
    setMessage(null)
    const res = await fetch("/api/email/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tokenValid ? { token, ...body } : body),
    })
    const data = (await res.json().catch(() => ({}))) as MailPreferences & {
      error?: string
      sent?: boolean
    }
    if (!res.ok) throw new Error(data.error || "Couldn't update your preferences.")
    if (typeof data.unsubscribed === "boolean") {
      setPrefs({
        masked: data.masked ?? prefs?.masked ?? "",
        unsubscribed: data.unsubscribed,
        newsletter: data.newsletter,
      })
    }
    return data
  }

  async function requestLink(event: React.FormEvent) {
    event.preventDefault()
    try {
      await post({ email, action: "send_link" })
      setDone("link_sent")
      setStatus("idle")
    } catch (err) {
      setStatus("error")
      setMessage(err instanceof Error ? err.message : "Couldn't send a link.")
    }
  }

  async function unsubscribe(event: React.FormEvent) {
    event.preventDefault()
    try {
      await post({ action: "unsubscribe" })
      setDone("unsubscribed")
      setStatus("idle")
    } catch (err) {
      setStatus("error")
      setMessage(err instanceof Error ? err.message : "Couldn't unsubscribe.")
    }
  }

  async function resubscribe(newsletter: boolean) {
    try {
      await post({ action: "resubscribe", newsletter })
      setDone("resubscribed")
      setStatus("idle")
    } catch (err) {
      setStatus("error")
      setMessage(err instanceof Error ? err.message : "Couldn't resubscribe.")
    }
  }

  async function setNewsletter(on: boolean) {
    try {
      await post({ action: "newsletter", newsletter: on })
      setStatus("idle")
    } catch (err) {
      setStatus("error")
      setMessage(err instanceof Error ? err.message : "Couldn't update the newsletter.")
    }
  }

  return (
    <div className="w-full space-y-10 sm:space-y-14">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Email Preferences</p>
        <h1 className="mx-auto mt-3 max-w-[20ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
          {optionalOff ? (
            <>
              You&apos;re Unsubscribed
            </>
          ) : (
            <>
              Manage Your Mail
            </>
          )}
        </h1>
        <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted normal-case 2xl:text-lg">
          {masked ? (
            <>
              Preferences for <span className="text-foreground font-medium">{masked}</span>.
              {optionalOff
                ? " Optional SkillsSync mail has stopped for this address."
                : " Opening this page does not change anything until you confirm below."}{" "}
              Sign-in, password, and payment emails always send.
            </>
          ) : (
            <>
              Stop optional SkillsSync mail — newsletter and product updates — or turn it
              back on. We send a signed link so only you can change the address. Sign-in
              codes, password mail, and payment receipts still send.
            </>
          )}
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-3 xl:gap-4">
        {[
          {
            label: "Optional mail",
            value: optionalOff ? "Off" : tokenValid ? "On" : "—",
            hint: "Newsletter and product notes",
          },
          {
            label: "Newsletter",
            value: tokenValid ? (prefs?.newsletter ? "On" : "Off") : "—",
            hint: "The occasional list",
          },
          {
            label: "Security mail",
            value: "Always on",
            hint: "Codes, password, payment",
          },
        ].map((item) => (
          <div key={item.label} className="flex flex-col gap-2 rounded-xl bg-brand-blue p-5 text-white sm:p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-white/85 uppercase">
              {item.label}
            </p>
            <p className="text-2xl leading-tight font-bold tracking-tight normal-case">{item.value}</p>
            <p className="text-sm text-white/85 leading-snug">{item.hint}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">
          This will stop
        </p>
        <div className="grid gap-3 sm:grid-cols-3 xl:gap-4">
          {STOP.map((item) => (
            <div key={item.title} className="rounded-xl border border-border p-5 space-y-1.5 sm:p-6">
              <p className="text-sm font-semibold capitalize">{item.title}</p>
              <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">
          This still sends
        </p>
        <div className="grid gap-3 sm:grid-cols-3 xl:gap-4">
          {KEEP.map((item) => (
            <div key={item.title} className="rounded-xl border border-border p-5 space-y-1.5 sm:p-6">
              <p className="text-sm font-semibold capitalize">{item.title}</p>
              <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {message && (
        <p className="text-sm text-destructive" role="alert">
          {message}
        </p>
      )}

      {done === "link_sent" ? (
        <div className="rounded-xl border border-border p-5 sm:p-8 space-y-3">
          <p className="text-2xl leading-tight font-bold tracking-tight normal-case">Check Your Inbox.</p>
          <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">
            If {email || "that address"} receives SkillsSync mail, a preferences link is on the
            way. Opening it does not unsubscribe you — you confirm on the next page.
          </p>
          <button className={SECONDARY}
            type="button"
            onClick={() => {
              setDone(null)
              setEmail("")
            }}
          >
            Use a Different Address
          </button>
        </div>
      ) : done === "resubscribed" ? (
        <div className="rounded-xl border border-border p-5 sm:p-8 space-y-3">
          <p className="text-2xl leading-tight font-bold tracking-tight normal-case">Optional Mail Is On Again.</p>
          <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">
            {prefs?.newsletter
              ? "You're back on product updates and the newsletter."
              : "You're back on product updates. The newsletter is still off unless you join it below."}
          </p>
          {!prefs?.newsletter && (
            <button className={SECONDARY}
              type="button"
              disabled={busy}
              onClick={() => void setNewsletter(true)}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              Join the Newsletter Too
            </button>
          )}
        </div>
      ) : optionalOff ? (
        <div className="rounded-xl border border-border p-5 sm:p-8 space-y-4">
          <p className="text-2xl leading-tight font-bold tracking-tight normal-case">Optional Mail Has Stopped.</p>
          <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">
            We will not send the newsletter or product updates to this address. Sign-in codes,
            password mail, and payment receipts will still arrive.
          </p>
          <div className="flex flex-wrap gap-3">
            <button className={PRIMARY} type="button" disabled={busy} onClick={() => void resubscribe(false)}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              Resubscribe to Product Mail
            </button>
            <button className={SECONDARY}
              type="button"
              disabled={busy}
              onClick={() => void resubscribe(true)}
            >
              Resubscribe and Join the Newsletter
            </button>
          </div>
        </div>
      ) : tokenValid ? (
        <div className="space-y-4">
          <form onSubmit={unsubscribe} className="rounded-xl border border-border p-5 sm:p-8 space-y-4">
            <p className="text-2xl leading-tight font-bold tracking-tight normal-case">Stop Optional Mail</p>
            <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">
              This takes you off the newsletter and product updates in one step. It does not
              delete your account, and it does not stop sign-in, password, or payment mail.
            </p>
            <button className={PRIMARY} type="submit" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Unsubscribing…
                </>
              ) : (
                "Unsubscribe from Optional Emails"
              )}
            </button>
          </form>
          <div className="rounded-xl border border-border p-5 sm:p-8 space-y-3">
            <p className="text-2xl leading-tight font-bold tracking-tight normal-case">Newsletter Only</p>
            <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">
              {prefs?.newsletter
                ? "Leave the occasional list without stopping product updates."
                : "Join the occasional list. Product updates stay as they are."}
            </p>
            <button className={SECONDARY}
              type="button"
              disabled={busy}
              onClick={() => void setNewsletter(!prefs?.newsletter)}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {prefs?.newsletter ? "Leave the Newsletter" : "Join the Newsletter"}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={requestLink} className="rounded-xl border border-border p-5 sm:p-8 space-y-4">
          <p className="text-2xl leading-tight font-bold tracking-tight normal-case">Request a Preferences Link</p>
          <p className="max-w-[75ch] text-base text-landing-muted leading-relaxed normal-case">
            Enter the address SkillsSync writes to. We email a signed link — we do not
            unsubscribe you from this page, so nobody else can change your mail.
          </p>
          <div className="max-w-md">
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email address</label>
            <input
              className={FIELD}
              id="email"
              type="email"
              required
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
            />
          </div>
          <button className={PRIMARY} type="submit" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Email Me a Preferences Link"
            )}
          </button>
        </form>
      )}

      <p className="text-xs text-landing-muted leading-relaxed normal-case">
        Have an account?{" "}
        <Link href="/auth/login" className="text-foreground underline underline-offset-4">
          Sign In
        </Link>
        . Questions:{" "}
        <a href="mailto:hello@skillssync.xyz" className="text-foreground underline underline-offset-4">
          hello@skillssync.xyz
        </a>
        . How we use addresses is in the{" "}
        <Link href="/privacy" className="text-foreground underline underline-offset-4">
          privacy policy
        </Link>
        .
      </p>
    </div>
  )
}

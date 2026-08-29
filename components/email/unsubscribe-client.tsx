"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { MailPreferences } from "@/lib/email/unsubscribe"
import { Loader2 } from "lucide-react"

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
    <div className="w-full max-w-2xl space-y-10">
      <header className="space-y-3">
        <p className="editorial-eyebrow">Email preferences</p>
        <h1 className="display-serif text-4xl sm:text-5xl leading-[0.95] tracking-tight">
          {optionalOff ? (
            <>
              You&apos;re <span className="italic font-light text-primary">Unsubscribed</span>
            </>
          ) : (
            <>
              Manage Your <span className="italic font-light text-primary">Mail</span>
            </>
          )}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed normal-case">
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
        <div className="editorial-rule" />
      </header>

      <div className="grid gap-px bg-border border border-border sm:grid-cols-3">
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
          <div key={item.label} className="bg-card p-5 space-y-1">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {item.label}
            </p>
            <p className="display-serif text-2xl tracking-tight">{item.value}</p>
            <p className="text-xs text-muted-foreground leading-snug">{item.hint}</p>
          </div>
        ))}
      </div>

      <section className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          This will stop
        </p>
        <div className="grid gap-px bg-border border border-border sm:grid-cols-3">
          {STOP.map((item) => (
            <div key={item.title} className="bg-card p-5 space-y-1.5">
              <p className="text-sm font-semibold capitalize">{item.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed normal-case">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          This still sends
        </p>
        <div className="grid gap-px bg-border border border-border sm:grid-cols-3">
          {KEEP.map((item) => (
            <div key={item.title} className="bg-card p-5 space-y-1.5">
              <p className="text-sm font-semibold capitalize">{item.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed normal-case">{item.body}</p>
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
        <div className="border border-border bg-card p-6 space-y-3">
          <p className="display-serif text-2xl tracking-tight">Check Your Inbox.</p>
          <p className="text-sm text-muted-foreground leading-relaxed normal-case">
            If {email || "that address"} receives SkillsSync mail, a preferences link is on the
            way. Opening it does not unsubscribe you — you confirm on the next page.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setDone(null)
              setEmail("")
            }}
          >
            Use a Different Address
          </Button>
        </div>
      ) : done === "resubscribed" ? (
        <div className="border border-border bg-card p-6 space-y-3">
          <p className="display-serif text-2xl tracking-tight">Optional Mail Is On Again.</p>
          <p className="text-sm text-muted-foreground leading-relaxed normal-case">
            {prefs?.newsletter
              ? "You're back on product updates and the newsletter."
              : "You're back on product updates. The newsletter is still off unless you join it below."}
          </p>
          {!prefs?.newsletter && (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void setNewsletter(true)}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              Join the Newsletter Too
            </Button>
          )}
        </div>
      ) : optionalOff ? (
        <div className="border border-border bg-card p-6 space-y-4">
          <p className="display-serif text-2xl tracking-tight">Optional Mail Has Stopped.</p>
          <p className="text-sm text-muted-foreground leading-relaxed normal-case">
            We will not send the newsletter or product updates to this address. Sign-in codes,
            password mail, and payment receipts will still arrive.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button type="button" disabled={busy} onClick={() => void resubscribe(false)}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              Resubscribe to Product Mail
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void resubscribe(true)}
            >
              Resubscribe and Join the Newsletter
            </Button>
          </div>
        </div>
      ) : tokenValid ? (
        <div className="space-y-4">
          <form onSubmit={unsubscribe} className="border border-border bg-card p-6 space-y-4">
            <p className="display-serif text-2xl tracking-tight">Stop Optional Mail</p>
            <p className="text-sm text-muted-foreground leading-relaxed normal-case">
              This takes you off the newsletter and product updates in one step. It does not
              delete your account, and it does not stop sign-in, password, or payment mail.
            </p>
            <Button type="submit" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Unsubscribing…
                </>
              ) : (
                "Unsubscribe from Optional Emails"
              )}
            </Button>
          </form>
          <div className="border border-border bg-card p-6 space-y-3">
            <p className="display-serif text-2xl tracking-tight">Newsletter Only</p>
            <p className="text-sm text-muted-foreground leading-relaxed normal-case">
              {prefs?.newsletter
                ? "Leave the occasional list without stopping product updates."
                : "Join the occasional list. Product updates stay as they are."}
            </p>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void setNewsletter(!prefs?.newsletter)}
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {prefs?.newsletter ? "Leave the Newsletter" : "Join the Newsletter"}
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={requestLink} className="border border-border bg-card p-6 space-y-4">
          <p className="display-serif text-2xl tracking-tight">Request a Preferences Link</p>
          <p className="text-sm text-muted-foreground leading-relaxed normal-case">
            Enter the address SkillsSync writes to. We email a signed link — we do not
            unsubscribe you from this page, so nobody else can change your mail.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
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
          <Button type="submit" disabled={busy}>
            {busy ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Email Me a Preferences Link"
            )}
          </Button>
        </form>
      )}

      <p className="text-xs text-muted-foreground leading-relaxed normal-case">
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

"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { Loader2, CheckCircle2 } from "lucide-react"
import { notify } from "@/lib/notify"
import { AuthSplitLayout } from "@/components/auth/auth-split-layout"

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  useEffect(() => {
    document.title = "Reset Password | SkillsSync"
  }, [])

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(
          (data as { error?: string }).error || "Couldn't send reset link. Please try again.",
        )
      }
      setEmailSent(true)
      notify.success("Reset link sent", `Check ${email} — the link expires in 60 minutes.`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected reset error. Please check your email and try again."
      setError(msg)
      notify.error("Couldn't send reset link", msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      headline="Forgot The Password. We Will Send A Link."
      quote="I had three years of assignments and no idea how to put them on a CV. SkillSync showed me I was already 80% of the way to a data analyst role — and exactly which two skills to learn next."
      quoteName="Aisha Mwangi"
      quoteRole="BSc Statistics graduate, Nairobi"
      quoteImage="/images/avatars/student-1.jpeg"
    >
      <div className="mb-8 space-y-2">
        <h1 className="text-4xl leading-[1.04] font-bold tracking-[-0.045em] normal-case sm:text-5xl">
          Reset Your Password
        </h1>
        <p className="text-sm leading-relaxed text-landing-muted">
          {emailSent
            ? "Check your email for the reset link."
            : "We'll send a link to your inbox."}
        </p>
      </div>

      {emailSent ? (
        <div className="space-y-5">
          <div className="rounded-md border border-success/30 bg-success/5 p-4 flex items-start gap-3">
            <CheckCircle2 className="size-5 text-success flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-success">Email sent.</p>
              <p className="text-xs text-landing-muted">
                The link expires in 60 minutes.
              </p>
            </div>
          </div>
          <Link
            href="/auth/login"
            className="text-sm text-foreground underline decoration-border hover:decoration-primary underline-offset-4"
          >
            Back To Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
          <Button type="submit" className="h-12 w-full rounded-full font-bold" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Sending…
              </>
            ) : (
              "Send Reset Link"
            )}
          </Button>
          <p className="text-center text-xs text-landing-muted pt-2">
            Remembered it?{" "}
            <Link
              href="/auth/login"
              className="text-foreground underline decoration-border hover:decoration-primary underline-offset-4"
            >
              Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthSplitLayout>
  )
}

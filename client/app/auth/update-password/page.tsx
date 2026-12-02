"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, CheckCircle2, XCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import {
  validatePasswordStrength,
  getPasswordRequirements,
  getPasswordStrengthColor,
} from "@server/lib/password-validation"
import { notify } from "@/lib/notify"
import { AuthSplitLayout } from "@/components/auth/auth-split-layout"

export default function UpdatePasswordPage() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false)
  const [success, setSuccess] = useState(false)
  const [countdown, setCountdown] = useState(3)
  const router = useRouter()

  useEffect(() => {
    document.title = "Update Password | SkillsSync"
  }, [])

  useEffect(() => {
    if (success && countdown > 0) {
      const t = setTimeout(() => setCountdown((c) => c - 1), 1000)
      return () => clearTimeout(t)
    } else if (success && countdown === 0) {
      router.push("/auth/login")
    }
  }, [success, countdown, router])

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }
    const validation = validatePasswordStrength(password)
    if (!validation.isValid) {
      setError(validation.errors.join(". "))
      setIsLoading(false)
      return
    }
    const supabase = createClient()
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      fetch("/api/email/auth-notification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "password_changed" }),
      }).catch(() => {})
      setSuccess(true)
      notify.success("Password updated", "Sign in with your new password.")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected password update error. Please try again."
      setError(msg)
      notify.error("Couldn't update password", msg)
    } finally {
      setIsLoading(false)
    }
  }

  const validation = password ? validatePasswordStrength(password) : null

  return (
    <AuthSplitLayout
      headline="Pick A New Password For This Account."
      quote="I had three years of assignments and no idea how to put them on a CV. SkillSync showed me I was already 80% of the way to a data analyst role — and exactly which two skills to learn next."
      quoteName="Aisha Mwangi"
      quoteRole="BSc Statistics graduate, Nairobi"
      quoteImage="/images/avatars/student-1.jpeg"
    >
      <div className="mb-8 space-y-2">
        <h1 className="text-4xl leading-[1.04] font-bold tracking-[-0.045em] normal-case sm:text-5xl">
          New Password
        </h1>
        <p className="text-sm leading-relaxed text-landing-muted">
          Choose a passphrase you have not used here before.
        </p>
      </div>

      {success ? (
            <div className="space-y-5">
              <div className="rounded-md border border-success/30 bg-success/5 p-5 flex flex-col items-center gap-3 text-center">
                <CheckCircle2 className="size-10 text-success" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-success">Password updated.</p>
                  <p className="text-xs text-landing-muted">
                    Redirecting to sign-in in {countdown}s…
                  </p>
                </div>
              </div>
              <Button onClick={() => router.push("/auth/login")} className="h-12 w-full rounded-full font-bold">
                Go To Sign In
              </Button>
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs">New password</Label>
                  {validation && (
                    <span
                      className={`text-xs font-semibold uppercase tracking-[0.16em] ${getPasswordStrengthColor(validation.strength)}`}
                    >
                      {validation.strength}
                    </span>
                  )}
                </div>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setShowPasswordRequirements(true)
                  }}
                  onFocus={() => setShowPasswordRequirements(true)}
                />
                {showPasswordRequirements && password && (
                  <div className="rounded-md border border-border bg-muted/30 p-3 mt-2 space-y-1 text-xs">
                    {getPasswordRequirements(password).map((req, i) => (
                      <div key={i} className="flex items-center gap-2">
                        {req.met ? (
                          <CheckCircle2 className="size-3.5 text-success shrink-0" />
                        ) : (
                          <XCircle className="size-3.5 text-landing-muted shrink-0" />
                        )}
                        <span className={req.met ? "text-success" : "text-landing-muted"}>
                          {req.text}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm" className="text-xs">Confirm new password</Label>
                <Input
                  id="confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-destructive">Passwords do not match.</p>
                )}
              </div>

              {error && <p className="text-xs text-destructive">{error}</p>}

              <Button type="submit" className="h-12 w-full rounded-full font-bold" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Updating…
                  </>
                ) : (
                  "Update Password"
                )}
              </Button>
            </form>
          )}
    </AuthSplitLayout>
  )
}

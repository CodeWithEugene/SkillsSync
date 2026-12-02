"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { Loader2, Mail } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { notify } from "@/lib/notify"
import { AuthSplitLayout } from "@/components/auth/auth-split-layout"
import { GoogleIdentityButton, preloadGoogleIdentity } from "@/lib/auth/google-sign-in"
import {
  AuthDivider,
  AuthField,
  AuthFooter,
  AuthPasswordField,
} from "@/components/auth/auth-fields"

export default function LoginPage() {
  const [showOtp, setShowOtp] = useState(false)
  const [otpEmail, setOtpEmail] = useState("")
  const [otpCode, setOtpCode] = useState("")
  const [isOtpSending, setIsOtpSending] = useState(false)
  const [isOtpVerifying, setIsOtpVerifying] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpError, setOtpError] = useState<string | null>(null)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    document.title = "Sign In | SkillsSync"
    void preloadGoogleIdentity()
  }, [])

  const handleSendOtp = async () => {
    setIsOtpSending(true)
    setOtpError(null)
    setOtpSent(false)
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, action: "send" }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || "Unable to send OTP. Confirm your email address and try again.")
      setOtpSent(true)
      notify.success("OTP sent", `Check ${otpEmail} for the code.`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unable to send OTP."
      setOtpError(msg)
      notify.error("Couldn't send OTP", msg)
    } finally {
      setIsOtpSending(false)
    }
  }

  const handleVerifyOtp = async () => {
    setIsOtpVerifying(true)
    setOtpError(null)
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, action: "verify", code: otpCode }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.error || "OTP verification failed. Check the code and submit again.")
      window.location.href = data.redirect || "/dashboard"
    } catch (err: unknown) {
      setOtpError(err instanceof Error ? err.message : "OTP verification failed.")
    } finally {
      setIsOtpVerifying(false)
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)
    try {
      const { data: authData, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      if (authData.user) {
        fetch("/api/email/auth-notification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "login" }),
        }).catch(() => {})
        const { data: userGoal } = await supabase
          .from("user_goals")
          .select("onboarding_completed")
          .eq("user_id", authData.user.id)
          .single()
        window.location.href = userGoal?.onboarding_completed ? "/dashboard" : "/onboarding"
      } else {
        window.location.href = "/dashboard"
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected sign-in error. Please refresh and try again."
      setError(msg)
      notify.error("Sign-in failed", msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      headline={
        <>
          Your Next Role, One Skill at a Time.
        </>
      }
      quote="A statistics graduate adds their degree and two class projects. Their gap report shows employers ask most for SQL and Power BI, so they start with SQL and build a dashboard to show in interviews."
      quoteName="Statistics graduate"
      quoteRole="Example journey, aiming for a data analyst role"
      quoteImage="/images/avatars/student-1.jpeg"
    >
      <div className="mb-8 space-y-2">
        <h1 className="text-4xl leading-[1.04] font-bold tracking-[-0.045em] normal-case sm:text-5xl">
          Welcome Back
        </h1>
        <p className="text-sm leading-relaxed text-landing-muted">
          Sign in to pick up your skills profile, gap report and roadmap.
        </p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5">
        <AuthField
          id="email"
          label="Email"
          icon={Mail}
          type="email"
          placeholder="Enter your email"
          required
          autoComplete="email"
          value={email}
          onChange={setEmail}
        />

        <AuthPasswordField
          id="password"
          label="Password"
          required
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          extra={
            <Link
              href="/auth/reset-password"
              className="text-xs font-semibold text-brand-blue hover:underline underline-offset-4"
            >
              Forgot Password?
            </Link>
          }
        />

        {error && <p className="text-xs text-destructive">{error}</p>}

        <Button
          type="submit"
          className="h-12 w-full rounded-full text-[15px] font-bold"
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing In…
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="mt-5 space-y-5">
        <AuthDivider />

        <GoogleIdentityButton
          label="Continue With Google"
          disabled={isLoading}
          onError={(msg) => {
            setError(msg)
            notify.error("Sign-in failed", msg)
          }}
        />

        <Button
          type="button"
          variant="outline"
          className="h-12 w-full rounded-full font-bold"
          onClick={() => setShowOtp((v) => !v)}
          disabled={isLoading}
        >
          {showOtp ? "Hide Email OTP" : "Continue With Email OTP"}
        </Button>

        {showOtp && (
          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            <div className="space-y-1.5">
              <Label htmlFor="otp-email" className="text-[13px] font-medium">Email</Label>
              <Input
                id="otp-email"
                type="email"
                placeholder="you@example.com"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>
            <Button type="button" className="h-11 w-full rounded-full font-bold" onClick={handleSendOtp} disabled={isOtpSending}>
              {isOtpSending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Sending OTP…
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
            {otpSent && (
              <>
                <div className="space-y-1.5">
                  <Label htmlFor="otp-code" className="text-[13px] font-medium">Code</Label>
                  <Input
                    id="otp-code"
                    type="text"
                    placeholder="123456"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="h-11 rounded-xl"
                  />
                </div>
                <Button type="button" className="h-11 w-full rounded-full font-bold" onClick={handleVerifyOtp} disabled={isOtpVerifying}>
                  {isOtpVerifying ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    "Verify OTP"
                  )}
                </Button>
              </>
            )}
            {otpError && <p className="text-xs text-destructive">{otpError}</p>}
          </div>
        )}

        <AuthFooter
          prompt="Don't have an account?"
          href="/auth/register"
          linkLabel="Sign Up"
        />
      </div>
    </AuthSplitLayout>
  )
}

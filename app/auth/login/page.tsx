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
import { preloadGoogleIdentity, startGoogleSignIn } from "@/lib/auth/google-sign-in"
import {
  AuthDivider,
  AuthField,
  AuthFooter,
  AuthPasswordField,
  GoogleButton,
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  useEffect(() => {
    document.title = "Sign In | SkillSync"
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

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true)
    setError(null)
    try {
      await startGoogleSignIn()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected sign-in error. Please refresh and try again."
      if (msg.toLowerCase().includes("popup_closed") || msg.toLowerCase().includes("cancelled")) {
        setIsGoogleLoading(false)
        return
      }
      setError(msg)
      notify.error("Sign-in failed", msg)
      setIsGoogleLoading(false)
    }
  }

  return (
    <AuthSplitLayout
      headline={
        <>
          Coursework, Measured Against The Job.
        </>
      }
      quote="I had three years of assignments and no idea how to put them on a CV. SkillSync showed me I was already 80% of the way to a data analyst role — and exactly which two skills to learn next."
      quoteName="Aisha Mwangi"
      quoteRole="BSc Statistics graduate, Nairobi"
      quoteImage="/images/avatars/student-1.jpeg"
    >
      <div className="mb-8 space-y-2">
        <h1 className="display-serif text-4xl leading-[1.05] tracking-tight sm:text-[2.75rem]">
          Welcome Back
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Sign in to pick up your skill map, documents, and career gap analysis.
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
              className="text-xs font-medium text-primary hover:underline underline-offset-4"
            >
              Forgot Password?
            </Link>
          }
        />

        {error && <p className="text-xs text-destructive">{error}</p>}

        <Button
          type="submit"
          className="h-12 w-full rounded-lg text-[15px] font-semibold"
          disabled={isLoading || isGoogleLoading}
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

        <AuthDivider />

        <GoogleButton
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || isLoading}
          loading={isGoogleLoading}
          label="Continue With Google"
        />

        <Button
          type="button"
          variant="outline"
          className="h-12 w-full rounded-lg"
          onClick={() => setShowOtp((v) => !v)}
          disabled={isLoading}
        >
          {showOtp ? "Hide Email OTP" : "Continue With Email OTP"}
        </Button>

        {showOtp && (
          <div className="space-y-3 rounded-lg border border-border bg-card p-4">
            <div className="space-y-1.5">
              <Label htmlFor="otp-email" className="text-[13px] font-medium">Email</Label>
              <Input
                id="otp-email"
                type="email"
                placeholder="you@example.com"
                required
                value={otpEmail}
                onChange={(e) => setOtpEmail(e.target.value)}
                className="h-11 rounded-lg"
              />
            </div>
            <Button type="button" className="w-full rounded-lg" onClick={handleSendOtp} disabled={isOtpSending}>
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
                    className="h-11 rounded-lg"
                  />
                </div>
                <Button type="button" className="w-full rounded-lg" onClick={handleVerifyOtp} disabled={isOtpVerifying}>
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
      </form>
    </AuthSplitLayout>
  )
}

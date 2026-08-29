"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Loader2, CheckCircle2, XCircle, Mail, User } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import {
  validatePasswordStrength,
  getPasswordRequirements,
  getPasswordStrengthColor,
} from "@/lib/password-validation"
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

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [showPasswordRequirements, setShowPasswordRequirements] = useState(false)

  useEffect(() => {
    document.title = "Create Account | SkillSync"
    void preloadGoogleIdentity()
  }, [])

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    const passwordValidation = validatePasswordStrength(password)
    if (!passwordValidation.isValid) {
      setError(passwordValidation.errors.join(". "))
      setIsLoading(false)
      return
    }

    const supabase = createClient()
    try {
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
            full_name: `${firstName} ${lastName}`,
          },
        },
      })
      if (signUpError) throw signUpError
      if (signUpData.user) {
        fetch("/api/email/auth-notification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "signup" }),
        }).catch(() => {})
        notify.success("Account created", "Let's set up your career goal next.")
        window.location.href = "/onboarding"
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected sign-up error. Please try again."
      setError(msg)
      notify.error("Sign-up failed", msg)
      setIsLoading(false)
    }
  }

  const handleGoogleSignUp = async () => {
    setIsGoogleLoading(true)
    setError(null)
    try {
      await startGoogleSignIn()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unexpected sign-up error. Please try again."
      if (msg.toLowerCase().includes("popup_closed") || msg.toLowerCase().includes("cancelled")) {
        setIsGoogleLoading(false)
        return
      }
      setError(msg)
      notify.error("Sign-up failed", msg)
      setIsGoogleLoading(false)
    }
  }

  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword
  const validation = password ? validatePasswordStrength(password) : null

  return (
    <AuthSplitLayout
      headline={
        <>
          A Profile Employers Can Actually Read.
        </>
      }
      quote="It stopped me guessing. Instead of an opinion, I got my own work measured against what the job actually requires. The evidence it quoted from my projects is what I took into the interview room."
      quoteName="Brian Kiptoo"
      quoteRole="Computer Science finalist, JKUAT"
      quoteImage="/images/avatars/student-2.jpeg"
    >
      <div className="mb-8 space-y-2">
        <h1 className="display-serif text-4xl leading-[1.05] tracking-tight sm:text-[2.75rem]">
          Create Your Account
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          You&rsquo;ll pick a target career on the next screen. Free to start.
        </p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <AuthField
            id="firstName"
            label="First name"
            icon={User}
            placeholder="Eugene"
            required
            autoComplete="given-name"
            value={firstName}
            onChange={setFirstName}
          />
          <AuthField
            id="lastName"
            label="Last name"
            icon={User}
            placeholder="Mutembei"
            required
            autoComplete="family-name"
            value={lastName}
            onChange={setLastName}
          />
        </div>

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
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(v) => {
            setPassword(v)
            setShowPasswordRequirements(true)
          }}
          onFocus={() => setShowPasswordRequirements(true)}
          extra={
            validation ? (
              <span
                className={`font-mono text-[10px] uppercase tracking-widest ${getPasswordStrengthColor(validation.strength)}`}
              >
                {validation.strength}
              </span>
            ) : null
          }
        />

        {showPasswordRequirements && password && (
          <div className="space-y-1 rounded-lg border border-border bg-muted/30 p-3 text-xs">
            {getPasswordRequirements(password).map((req, i) => (
              <div key={i} className="flex items-center gap-2">
                {req.met ? (
                  <CheckCircle2 className="size-3.5 shrink-0 text-success" />
                ) : (
                  <XCircle className="size-3.5 shrink-0 text-muted-foreground" />
                )}
                <span className={req.met ? "text-success" : "text-muted-foreground"}>
                  {req.text}
                </span>
              </div>
            ))}
          </div>
        )}

        <AuthPasswordField
          id="confirm-password"
          label="Confirm password"
          required
          autoComplete="new-password"
          placeholder="Confirm your password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />
        {confirmPassword && !passwordsMatch && (
          <p className="text-xs text-destructive">Passwords do not match.</p>
        )}
        {passwordsMatch && (
          <p className="flex items-center gap-1.5 text-xs text-success">
            <CheckCircle2 className="size-3" /> Match.
          </p>
        )}

        {error && <p className="text-xs text-destructive">{error}</p>}

        <Button
          type="submit"
          className="h-12 w-full rounded-lg text-[15px] font-semibold"
          disabled={isLoading || isGoogleLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Creating…
            </>
          ) : (
            "Sign Up"
          )}
        </Button>

        <AuthDivider />

        <GoogleButton
          onClick={handleGoogleSignUp}
          disabled={isGoogleLoading || isLoading}
          loading={isGoogleLoading}
          label="Continue With Google"
        />

        <AuthFooter
          prompt="Already have an account?"
          href="/auth/login"
          linkLabel="Sign In"
        />
      </form>
    </AuthSplitLayout>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"
import { GoogleButton } from "@/components/auth/auth-fields"
import { createClient } from "@/lib/supabase/client"

const GSI_SRC = "https://accounts.google.com/gsi/client"

type PromptMoment = {
  isDismissedMoment: () => boolean
  isNotDisplayed: () => boolean
  isSkippedMoment: () => boolean
}

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string
    callback: (response: { credential?: string }) => void
    ux_mode?: "popup" | "redirect"
    context?: "signin" | "signup"
    auto_select?: boolean
    itp_support?: boolean
    use_fedcm_for_button?: boolean
  }) => void
  prompt: (listener?: (moment: PromptMoment) => void) => void
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: "standard" | "icon"
      theme?: "outline" | "filled_blue" | "filled_black"
      size?: "large" | "medium" | "small"
      text?: "signin_with" | "signup_with" | "continue_with" | "signin"
      shape?: "rectangular" | "pill" | "circle" | "square"
      width?: number
      locale?: string
    },
  ) => void
}

declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleAccountsId } }
  }
}

let scriptPromise: Promise<void> | null = null

export function preloadGoogleIdentity() {
  if (typeof window === "undefined") return Promise.resolve()
  if (window.google?.accounts?.id) return Promise.resolve()
  if (scriptPromise) return scriptPromise
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GSI_SRC}"]`)
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true })
      existing.addEventListener("error", () => reject(new Error("Couldn't load Google sign-in.")), {
        once: true,
      })
      return
    }
    const script = document.createElement("script")
    script.src = GSI_SRC
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Couldn't load Google sign-in."))
    document.head.appendChild(script)
  })
  return scriptPromise
}

async function finishSession(token: string) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token,
  })
  if (error) throw error
  const user = data.user ?? data.session?.user ?? (await supabase.auth.getUser()).data.user
  if (!user) throw new Error("Google signed in, but no session was created.")

  const createdMs = user.created_at ? Date.parse(user.created_at) : NaN
  const isNewAccount = Number.isFinite(createdMs) && Date.now() - createdMs < 2 * 60 * 1000
  fetch("/api/email/auth-notification", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: isNewAccount ? "signup" : "login" }),
    keepalive: true,
  }).catch(() => {})

  const { data: userGoal } = await supabase
    .from("user_goals")
    .select("onboarding_completed")
    .eq("user_id", user.id)
    .single()
  window.location.href = userGoal?.onboarding_completed ? "/dashboard" : "/onboarding"
}

function clientId() {
  return process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ?? ""
}

/** Same custom button; Google owns the click so the popup stays on this origin. */
export function GoogleIdentityButton({
  label,
  disabled,
  onError,
}: {
  label: string
  disabled?: boolean
  onError: (message: string) => void
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const onErrorRef = useRef(onError)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      try {
        await preloadGoogleIdentity()
        const host = overlayRef.current
        const google = window.google?.accounts?.id
        const id = clientId()
        if (cancelled || !host || !google) return
        if (!id) {
          onErrorRef.current("Google sign-in is missing NEXT_PUBLIC_GOOGLE_CLIENT_ID.")
          return
        }
        google.initialize({
          client_id: id,
          ux_mode: "popup",
          context: "signin",
          auto_select: false,
          itp_support: true,
          use_fedcm_for_button: false,
          callback: (response) => {
            void (async () => {
              setLoading(true)
              try {
                if (!response.credential) throw new Error("Google sign-in was cancelled.")
                await finishSession(response.credential)
              } catch (err) {
                const msg = err instanceof Error ? err.message : "Google sign-in failed."
                if (!/cancelled|popup_closed/i.test(msg)) onErrorRef.current(msg)
                setLoading(false)
              }
            })()
          },
        })
        host.replaceChildren()
        google.renderButton(host, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          width: Math.max(host.offsetWidth || host.parentElement?.offsetWidth || 320, 240),
        })
      } catch (err) {
        if (!cancelled) {
          onErrorRef.current(err instanceof Error ? err.message : "Couldn't load Google sign-in.")
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="relative">
      <div className="pointer-events-none" aria-hidden>
        <GoogleButton onClick={() => {}} disabled={disabled || loading} loading={loading} label={label} />
      </div>
      <div
        ref={overlayRef}
        className={`absolute inset-0 z-10 overflow-hidden opacity-0 [&>div]:h-full [&>div]:w-full ${
          disabled || loading ? "pointer-events-none" : ""
        }`}
      />
    </div>
  )
}

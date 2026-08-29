"use client"

import { createClient } from "@/lib/supabase/client"

const GSI_SRC = "https://accounts.google.com/gsi/client"

type CodeClient = { requestCode: () => void }

type GoogleOauth2 = {
  accounts: {
    oauth2: {
      initCodeClient: (config: {
        client_id: string
        scope: string
        ux_mode: "popup"
        callback: (response: { code?: string; error?: string; error_description?: string }) => void
      }) => CodeClient
    }
  }
}

declare global {
  interface Window {
    google?: GoogleOauth2
  }
}

let scriptPromise: Promise<void> | null = null

export function preloadGoogleIdentity() {
  if (typeof window === "undefined") return Promise.resolve()
  if (window.google?.accounts?.oauth2) return Promise.resolve()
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

async function exchangeCode(code: string) {
  const res = await fetch("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  })
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string }
  if (!res.ok || !data.token) {
    throw new Error(data.error || "Google sign-in failed.")
  }
  return data.token
}

async function finishSession(token: string) {
  const supabase = createClient()
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token,
  })
  if (error) throw error
  const user = data.user
  if (!user) throw new Error("Google sign-in failed.")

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

/** Opens Google's account picker on this site's origin, not supabase.co. Must run from a click. */
export function startGoogleSignIn(): Promise<void> {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim()
  if (!clientId) {
    return Promise.reject(
      new Error("Google sign-in is missing NEXT_PUBLIC_GOOGLE_CLIENT_ID."),
    )
  }
  const google = window.google?.accounts?.oauth2
  if (!google) {
    return Promise.reject(new Error("Google sign-in is still loading. Try again."))
  }

  return new Promise((resolve, reject) => {
    const client = google.initCodeClient({
      client_id: clientId,
      scope: "openid email profile",
      ux_mode: "popup",
      callback: (response) => {
        void (async () => {
          try {
            if (response.error) {
              throw new Error(response.error_description || response.error)
            }
            if (!response.code) throw new Error("Google sign-in was cancelled.")
            const token = await exchangeCode(response.code)
            await finishSession(token)
            resolve()
          } catch (err) {
            reject(err instanceof Error ? err : new Error("Google sign-in failed."))
          }
        })()
      },
    })
    client.requestCode()
  })
}

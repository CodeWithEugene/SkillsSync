import { NextRequest, NextResponse } from "next/server"
import { HTTP, apiError, readJsonBody } from "@/lib/api-errors"

export async function POST(request: NextRequest) {
  const parsed = await readJsonBody<{ code?: string }>(request)
  if (!parsed.ok) return parsed.response

  const code = parsed.data.code?.trim()
  if (!code) return apiError("Missing Google authorization code.", HTTP.BAD_REQUEST)

  const clientId =
    process.env.GOOGLE_CLIENT_ID?.trim() || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
  if (!clientId || !clientSecret) {
    return apiError("Google sign-in is not configured.", HTTP.BAD_GATEWAY)
  }

  const body = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "authorization_code",
    redirect_uri: "postmessage",
  })

  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(12_000),
    })
    const data = (await res.json().catch(() => ({}))) as {
      id_token?: string
      error?: string
      error_description?: string
    }
    if (!res.ok || !data.id_token) {
      console.error("[auth/google] token exchange failed:", data.error || res.status)
      return apiError("Couldn't complete Google sign-in. Please try again.", HTTP.BAD_GATEWAY)
    }
    return NextResponse.json({ token: data.id_token })
  } catch (err) {
    console.error("[auth/google] token exchange error:", err)
    return apiError("Couldn't complete Google sign-in. Please try again.", HTTP.BAD_GATEWAY)
  }
}

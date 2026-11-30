import { createClient } from "@server/lib/supabase/server"
import { NextResponse } from "next/server"
import type { EmailOtpType } from "@supabase/supabase-js"
import { getUserGoal } from "@server/lib/db"
import { sendAuthNotification } from "@server/lib/email"
import { displayFirstName } from "@server/lib/email/brand"
import { signInContextFromRequest } from "@server/lib/email/sign-in-context"

const HASH_TYPES = new Set<EmailOtpType>(["recovery", "magiclink", "email", "signup"])

async function finishSignIn(origin: string, request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(`${origin}/auth/login`)
  }

  if (user.email) {
    const email = user.email
    const createdMs = user.created_at ? Date.parse(user.created_at) : NaN
    const isNewAccount =
      Number.isFinite(createdMs) && Date.now() - createdMs < 2 * 60 * 1000
    const firstName = displayFirstName(user.user_metadata, email)
    void (async () => {
      try {
        await sendAuthNotification(
          email,
          isNewAccount ? "signup" : "login",
          firstName,
          isNewAccount ? undefined : await signInContextFromRequest(request),
        )
      } catch (err) {
        console.error("Auth notification email failed:", err)
      }
    })()
  }

  const userGoal = await getUserGoal(user.id)
  const redirectPath = userGoal?.onboardingCompleted ? "/dashboard" : "/onboarding"
  return NextResponse.redirect(`${origin}${redirectPath}`)
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const origin = requestUrl.origin
  const code = requestUrl.searchParams.get("code")
  const tokenHash = requestUrl.searchParams.get("token_hash")
  const typeParam = requestUrl.searchParams.get("type")

  const supabase = await createClient()

  if (tokenHash && typeParam && HASH_TYPES.has(typeParam as EmailOtpType)) {
    const type = typeParam as EmailOtpType
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
    if (error) {
      return NextResponse.redirect(`${origin}/auth/login?error=${encodeURIComponent(error.message)}`)
    }
    if (type === "recovery") {
      return NextResponse.redirect(`${origin}/auth/update-password`)
    }
    return finishSignIn(origin, request)
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      return NextResponse.redirect(`${origin}/auth/login?error=${encodeURIComponent(error.message)}`)
    }
    return finishSignIn(origin, request)
  }

  return NextResponse.redirect(`${origin}/auth/login`)
}

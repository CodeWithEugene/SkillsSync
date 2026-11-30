import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
        },
      },
    },
  )

  let user = null
  try {
    const { data, error } = await supabase.auth.getUser()

    // If the user doesn't exist (e.g., deleted from database), sign out and clear cookies
    if (error && error.message.includes("user_not_found")) {
      await supabase.auth.signOut()
      user = null
    } else {
      user = data.user
    }
  } catch (error) {
    // Clear invalid session
    await supabase.auth.signOut()
    user = null
  }

  const path = request.nextUrl.pathname
  const isProtected =
    path.startsWith("/dashboard") ||
    path.startsWith("/evidence") ||
    path.startsWith("/jobs") ||
    path.startsWith("/you") ||
    path.startsWith("/documents") ||
    path.startsWith("/skills") ||
    path.startsWith("/profile") ||
    path.startsWith("/goals") ||
    path.startsWith("/onboarding") ||
    path.startsWith("/roadmap") ||
    path.startsWith("/insights") ||
    path.startsWith("/courses") ||
    path.startsWith("/compare")

  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = "/auth/login"
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

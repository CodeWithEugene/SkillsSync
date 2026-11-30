import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to your SkillsSync account to track demonstrated skills, measure career readiness, and benchmark against O*NET career paths.",
  alternates: {
    canonical: "/auth/login",
  },
}

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

import type React from "react"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Sign In",
  description:
    "Sign in to SkillsSync to pick up your skills profile, gap report and roadmap for the role you want.",
  path: "/auth/login",
})

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

import type React from "react"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Create Account",
  description:
    "Create your free SkillsSync account. Tell us the role you want and what you already know, and get a gap report and a roadmap for the skills employers ask for.",
  path: "/auth/register",
})

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

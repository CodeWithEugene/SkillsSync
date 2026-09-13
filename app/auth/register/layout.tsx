import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Create Account — Start Free",
  description:
    "Join SkillsSync for free. Turn lecture notes, assignments, and university projects into verifiable career evidence benchmarked against 230+ O*NET career paths.",
  alternates: {
    canonical: "/auth/register",
  },
}

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

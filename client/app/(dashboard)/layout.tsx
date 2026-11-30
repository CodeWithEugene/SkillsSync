import type React from "react"
import type { Metadata } from "next"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { requireAuth } from "@server/lib/supabase-auth"
import { getCareerGuidance, getDocuments, getExtractedSkills, getUserGoal } from "@server/lib/db"
import type { SidebarSnapshot } from "@/lib/dashboard/next-step"

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAuth()
  const firstName = user.user_metadata?.first_name || user.email?.split("@")[0] || "there"
  const goal = await getUserGoal(user.id)

  const [documents, skills, guidance] = goal
    ? await Promise.all([
        getDocuments(user.id),
        getExtractedSkills(user.id),
        getCareerGuidance(user.id),
      ])
    : [[], [], null]

  const snapshot: SidebarSnapshot = {
    firstName,
    target: goal?.socTitle || goal?.careerGoal || "Set a target career",
    score: guidance?.readinessScore ?? null,
    documentCount: documents.length,
    skillCount: skills.length,
    processing: documents.some((d) => d.status === "PROCESSING"),
    firstGap: guidance?.gaps[0]?.skill ?? null,
  }

  return <DashboardShell snapshot={snapshot}>{children}</DashboardShell>
}

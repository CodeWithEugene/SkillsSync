import { requireAuth } from "@server/lib/supabase-auth"
import {
  getDocuments,
  getExtractedSkills,
  getUserGoal,
  getCareerGuidance,
  getCourses,
  getSkillHistory,
} from "@server/lib/db"
import { HomeClient } from "@/components/home/home-client"
import { redirect } from "next/navigation"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Roadmap" }

export default async function DashboardPage() {
  const user = await requireAuth()

  const userGoal = await getUserGoal(user.id)
  if (!userGoal) {
    redirect("/onboarding")
  }

  const firstName = user.user_metadata?.first_name || user.email?.split("@")[0] || "there"

  const [documents, skills, guidance, courses, history] = await Promise.all([
    getDocuments(user.id),
    getExtractedSkills(user.id),
    getCareerGuidance(user.id),
    getCourses(user.id),
    getSkillHistory(user.id),
  ])

  return (
    <HomeClient
      firstName={firstName}
      socCode={userGoal.socCode}
      socTitle={userGoal.socTitle}
      careerGoal={userGoal.careerGoal}
      initialDocuments={documents}
      initialSkills={skills}
      initialGuidance={guidance}
      initialCourses={courses}
      initialHistory={history}
    />
  )
}

import { requireAuth } from "@server/lib/supabase-auth"
import { getCareerGuidance, getCourses, getUserGoal } from "@server/lib/db"
import CoursesList from "@/components/courses/courses-list"
import { CareerRoadmap } from "@/components/roadmap/career-roadmap"
import { PageHeader } from "@/components/ui/page-header"
import { CourseStatusChart } from "@/components/charts/plan-charts"
import { GapImportanceChart } from "@/components/charts/skill-charts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { redirect } from "next/navigation"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Roadmap" }

export default async function RoadmapPage() {
  const user = await requireAuth()
  const goal = await getUserGoal(user.id)
  if (!goal) redirect("/onboarding")

  const [courses, guidance] = await Promise.all([
    getCourses(user.id),
    getCareerGuidance(user.id),
  ])

  const target = goal.socTitle || goal.careerGoal || "your target"
  const gaps = guidance?.gaps ?? []
  const recs = guidance?.recommendations ?? []

  return (
    <div className="space-y-8">
      <PageHeader
        title="What to Do Next"
        description={`Concrete moves to get competent for ${target}. Courses you add live here.`}
      />

      {(gaps.length > 0 || courses.length > 0) && (
        <div className="grid gap-4 lg:grid-cols-2">
          <GapImportanceChart gaps={gaps} />
          <CourseStatusChart courses={courses} />
        </div>
      )}

      <CareerRoadmap target={target} recommendations={recs} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Gaps to Close</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {gaps.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Upload proof on Documents so we can name the skills this role still needs.
            </p>
          ) : (
            <ul className="space-y-3">
              {gaps.map((gap) => (
                <li key={gap.skill} className="space-y-1 rounded-md border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{gap.skill}</p>
                    <Badge variant="secondary" className="capitalize font-normal">
                      {gap.importance}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{gap.suggestion}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Courses on Your Plan</h2>
        <CoursesList initialCourses={courses} />
      </section>
    </div>
  )
}

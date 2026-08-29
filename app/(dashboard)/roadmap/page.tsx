import { requireAuth } from "@/lib/supabase-auth"
import { getCareerGuidance, getCourses, getUserGoal } from "@/lib/db"
import CoursesList from "@/components/courses/courses-list"
import { PageHeader } from "@/components/ui/page-header"
import { CourseStatusChart } from "@/components/charts/plan-charts"
import { GapImportanceChart } from "@/components/charts/skill-charts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { redirect } from "next/navigation"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Plan" }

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

      <div className="grid gap-4 lg:grid-cols-2">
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
                  <li key={gap.skill} className="rounded-md border border-border p-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium">{gap.skill}</p>
                      <Badge variant="secondary" className="capitalize font-normal">
                        {gap.importance}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{gap.suggestion}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recommended Moves</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recs.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                After the first extract, we list actions — a course, a project, or more proof.
              </p>
            ) : (
              <ol className="list-decimal space-y-2 pl-4 text-sm text-muted-foreground">
                {recs.map((rec) => (
                  <li key={rec} className="leading-relaxed">
                    {rec}
                  </li>
                ))}
              </ol>
            )}
            <Button asChild variant="outline" size="sm">
              <Link href="/jobs">Match a Job Posting</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Courses on Your Plan</h2>
        <CoursesList initialCourses={courses} />
      </section>
    </div>
  )
}

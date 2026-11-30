"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ReadinessScore } from "@/components/home/readiness-score"
import { ChipRow, uniqueSkillNames } from "@/components/dashboard/page-fill"
import { SkillGrowthInteractive } from "@/components/charts/skill-growth-interactive"
import type { CareerGuidance, Course, Document, ExtractedSkill, SkillHistory } from "@server/lib/db"
import type { GapItem } from "@/components/home/gap-sheet"
import { ArrowRight, Loader2, Upload } from "lucide-react"

type HomeScoredProps = {
  careerLabel: string
  scoring: boolean
  guidance: CareerGuidance | null
  documents: Document[]
  skills: ExtractedSkill[]
  courses: Course[]
  history: SkillHistory[]
  showUpload: boolean
  onUpload: () => void
  onOpenGap: (gap: GapItem) => void
}

const CARD =
  "gap-3 overflow-hidden border-[#0190fe] bg-[#0190fe] py-4 text-white shadow-sm lg:h-64"
const HEADER = "shrink-0 px-4 pb-0"
const BODY =
  "flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 [scrollbar-color:white_transparent]"
const FOOTER = "shrink-0 px-4 pt-0"
const MUTED = "text-xs text-white/75"
const CHIP = "border-white/25 bg-white/15 text-white"
const BTN_ON_BLUE =
  "border-white/50 bg-transparent text-white hover:bg-white/15 hover:text-white"

export function HomeScored({
  careerLabel,
  scoring,
  guidance,
  documents,
  skills,
  courses,
  history,
  showUpload,
  onUpload,
  onOpenGap,
}: HomeScoredProps) {
  const { names, total } = uniqueSkillNames(skills, 4)
  const planned = courses.filter((c) => c.status !== "completed")
  const gaps = guidance?.gaps.slice(0, 3) ?? []
  const recs = guidance?.recommendations?.slice(0, 2) ?? []

  return (
    <div className="space-y-6">
      {scoring && !guidance && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          Scoring your proof against {careerLabel}…
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className={CARD}>
          <CardHeader className={HEADER}>
            <CardTitle className="text-sm text-white">1. Skills You Have</CardTitle>
          </CardHeader>
          <CardContent className={BODY}>
            <div className="flex items-baseline gap-2">
              <p className="text-2xl font-semibold tabular-nums">{skills.length}</p>
              <p className={MUTED}>
                From {documents.length} file{documents.length === 1 ? "" : "s"}
              </p>
            </div>
            <ChipRow labels={names} badgeClassName={CHIP} />
            {total > names.length ? (
              <p className={MUTED}>+{total - names.length} more</p>
            ) : null}
          </CardContent>
          <CardFooter className={FOOTER}>
            <Button asChild variant="outline" size="sm" className={BTN_ON_BLUE}>
              <Link href="/skills">
                See All Skills
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardFooter>
        </Card>

        <Card className={CARD}>
          <CardHeader className={HEADER}>
            <CardTitle className="text-sm text-white">2. Skills This Job Needs</CardTitle>
          </CardHeader>
          <CardContent className={BODY}>
            {guidance ? (
              <>
                <ReadinessScore score={guidance.readinessScore} careerLabel={careerLabel} inverted />
                {gaps.length > 0 ? (
                  <ul className="space-y-1">
                    {gaps.map((gap) => (
                      <li key={gap.skill}>
                        <button
                          type="button"
                          onClick={() => onOpenGap(gap)}
                          className="flex w-full items-center justify-between gap-2 rounded-md border border-white/25 px-2 py-1 text-left text-sm text-white hover:bg-white/10"
                        >
                          <span className="truncate font-medium">{gap.skill}</span>
                          <span className="shrink-0 text-[11px] capitalize text-white/70">
                            {gap.importance}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={MUTED}>No named gaps yet — keep adding proof.</p>
                )}
              </>
            ) : (
              <p className={MUTED}>
                The score against {careerLabel} will land here in a moment.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className={CARD}>
          <CardHeader className={HEADER}>
            <CardTitle className="text-sm text-white">3. What to Do Next</CardTitle>
          </CardHeader>
          <CardContent className={BODY}>
            {recs.length > 0 ? (
              <ul className="space-y-1.5 text-xs text-white/80">
                {recs.map((rec) => (
                  <li key={rec} className="line-clamp-2 leading-relaxed">
                    {rec}
                  </li>
                ))}
              </ul>
            ) : (
              <p className={MUTED}>
                Actions appear once we finish scoring. Until then, add another piece of proof.
              </p>
            )}
            {planned.length > 0 && (
              <p className={MUTED}>
                {planned.length} course{planned.length === 1 ? "" : "s"} on your plan.
              </p>
            )}
          </CardContent>
          <CardFooter className={`${FOOTER} flex flex-wrap gap-2`}>
            <Button asChild variant="outline" size="sm" className={BTN_ON_BLUE}>
              <Link href="/roadmap">Open Plan</Link>
            </Button>
            {!showUpload && (
              <Button type="button" size="sm" variant="outline" className={BTN_ON_BLUE} onClick={onUpload}>
                <Upload className="size-3.5" />
                Add Proof
              </Button>
            )}
          </CardFooter>
        </Card>
      </div>

      <SkillGrowthInteractive history={history} skills={skills} />
    </div>
  )
}

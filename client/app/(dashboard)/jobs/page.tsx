import { requireAuth } from "@server/lib/supabase-auth"
import { getExtractedSkills } from "@server/lib/db"
import { Button } from "@/components/ui/button"
import CompareClient from "@/components/compare/compare-client"
import {
  ChipRow,
  IdeaGrid,
  StatGrid,
  StepRail,
  JOB_SOURCE_IDEAS,
  JOB_STEPS,
  countSkillTypes,
  namesForType,
  uniqueSkillNames,
} from "@/components/dashboard/page-fill"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Jobs" }

export default async function JobsPage() {
  const user = await requireAuth()
  const skills = await getExtractedSkills(user.id)
  const hasSkills = skills.length > 0
  const types = countSkillTypes(skills)
  const { names, total } = uniqueSkillNames(skills, 18)
  const playChips = uniqueSkillNames(skills, 1).names
  const techChips = namesForType(skills, "technical", 1).names
  const softChips = namesForType(skills, "soft", 1).names
  const transferChips = namesForType(skills, "transferable", 1).names

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Match a Posting</h1>
        <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
          Paste a job, attachment, or freelance brief. We score it against skills extracted from
          your proof — not a CV you typed.
        </p>
      </header>

      <StatGrid
        filled
        items={[
          {
            label: "Skills in play",
            value: String(skills.length),
            hint: hasSkills ? `${total} unique names` : "Upload coursework first",
            chips: playChips,
          },
          {
            label: "Technical",
            value: String(types.technical),
            hint: "Tools, languages, methods",
            chips: techChips,
          },
          {
            label: "Soft",
            value: String(types.soft),
            hint: "How you work with people",
            chips: softChips,
          },
          {
            label: "Transferable",
            value: String(types.transferable),
            hint: "Carry across roles",
            chips: transferChips,
          },
        ]}
      />

      {!hasSkills ? (
        <div className="space-y-10">
          <div className="rounded-lg border border-border bg-card p-6 space-y-4">
            <p className="text-lg font-semibold">Upload proof first</p>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              Matching needs skills extracted from your coursework. One document, 20 KES via M-PESA,
              then come back and paste a posting.
            </p>
            <Button asChild>
              <Link href="/evidence?upload=1">Upload Proof</Link>
            </Button>
          </div>
          <StepRail heading="The match loop" steps={JOB_STEPS} />
          <IdeaGrid heading="Where to get a posting" ideas={JOB_SOURCE_IDEAS} />
        </div>
      ) : (
        <div className="space-y-10">
          <div className="space-y-3">
            <p className="text-sm font-medium">Inventory being scored</p>
            <ChipRow labels={names} />
            {total > names.length ? (
              <p className="text-xs text-muted-foreground">+{total - names.length} more on Skills.</p>
            ) : null}
          </div>
          <CompareClient />
          <StepRail heading="How a match is built" steps={JOB_STEPS} />
        </div>
      )}
    </div>
  )
}

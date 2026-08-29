import type { ExtractedSkill } from "@/lib/db"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DOCUMENT_ACCEPT_LABEL } from "@/lib/documents/types"
import { cn } from "@/lib/utils"

export function countSkillTypes(skills: ExtractedSkill[]) {
  return {
    technical: skills.filter((s) => s.skillType === "technical").length,
    soft: skills.filter((s) => s.skillType === "soft").length,
    transferable: skills.filter((s) => s.skillType === "transferable").length,
  }
}

export function uniqueSkillNames(skills: ExtractedSkill[], limit = 16) {
  const names: string[] = []
  const seen = new Set<string>()
  for (const skill of skills) {
    const key = skill.skillName.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    names.push(skill.skillName)
  }
  return { names: names.slice(0, limit), total: names.length }
}

export function ChipRow({
  labels,
  badgeClassName,
}: {
  labels: string[]
  badgeClassName?: string
}) {
  if (labels.length === 0) return null
  return (
    <ul className="flex flex-wrap gap-1.5">
      {labels.map((label) => (
        <li key={label}>
          <Badge variant="secondary" className={cn("font-normal normal-case", badgeClassName)}>
            {label}
          </Badge>
        </li>
      ))}
    </ul>
  )
}

export function StatGrid({
  items,
}: {
  items: Array<{ label: string; value: string; hint?: string }>
}) {
  return (
    <div className={`grid gap-3 ${items.length === 4 ? "grid-cols-2 md:grid-cols-4" : items.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-4 space-y-1">
            <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
            <p className="text-2xl font-semibold tabular-nums tracking-tight truncate">{item.value}</p>
            {item.hint ? <p className="text-xs text-muted-foreground leading-snug">{item.hint}</p> : null}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function StepRail({
  heading,
  steps,
}: {
  heading?: string
  steps: Array<{ n: string; title: string; body: string }>
}) {
  return (
    <section className="space-y-3">
      {heading ? <h2 className="text-sm font-medium">{heading}</h2> : null}
      <div className="grid gap-3 md:grid-cols-3">
        {steps.map((step) => (
          <Card key={step.n}>
            <CardContent className="p-4 space-y-1.5">
              <p className="text-xs font-medium text-primary">{step.n}</p>
              <p className="text-sm font-semibold capitalize">{step.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

export function IdeaGrid({
  heading,
  ideas,
}: {
  heading?: string
  ideas: Array<{ title: string; body: string }>
}) {
  return (
    <section className="space-y-3">
      {heading ? <h2 className="text-sm font-medium">{heading}</h2> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {ideas.map((idea) => (
          <Card key={idea.title}>
            <CardContent className="p-4 space-y-1">
              <p className="text-sm font-semibold capitalize">{idea.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{idea.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}

export const PROOF_IDEAS = [
  {
    title: "Course Notes or a Marked Assignment",
    body: "What you actually learned this semester — labs, essays, unit outlines.",
  },
  {
    title: "Certificate or Transcript",
    body: "A degree, short course, or workshop. A photo of the page is fine.",
  },
  {
    title: "Slides or a Project Write-Up",
    body: "What you built, which tools you used, and for whom.",
  },
  {
    title: "Spreadsheet of Modules",
    body: "A list of units, grades, or completed courses still counts as proof.",
  },
]

export const LOOP_STEPS = [
  {
    n: "1",
    title: "Show What You've Learned",
    body: `Upload proof (${DOCUMENT_ACCEPT_LABEL}). 20 KES via M-PESA per file.`,
  },
  {
    n: "2",
    title: "See the Skills You Have",
    body: "We name skills quoted from the file — not from a CV you typed.",
  },
  {
    n: "3",
    title: "Close the Gap",
    body: "We compare that inventory to the job, career, or business you want, then tell you what to do next.",
  },
]

export const READING_STEPS = [
  {
    n: "1",
    title: "Stored Privately",
    body: "Only you can open the file. It is not used to train a public model.",
  },
  {
    n: "2",
    title: "Read as Evidence",
    body: "We read the pages, photo, or slides — not the filename.",
  },
  {
    n: "3",
    title: "Skills Named",
    body: "Each skill is quoted, then scored against your target.",
  },
]

export const JOB_STEPS = [
  {
    n: "1",
    title: "Skills from Proof",
    body: "Matching uses what we extracted from your files — not a CV you typed.",
  },
  {
    n: "2",
    title: "Paste the Posting",
    body: "Requirements and duties. Skip the company history if you can.",
  },
  {
    n: "3",
    title: "See the Overlap",
    body: "Matched, missing, and a verdict. Then close a gap from Plan.",
  },
]

export const JOB_SOURCE_IDEAS = [
  {
    title: "Company Career Page",
    body: "Copy the full posting — duties and must-haves, not just the job title.",
  },
  {
    title: "LinkedIn or BrighterMonday",
    body: "Paste the description. Cut the “about us” block if it is longer than the role.",
  },
  {
    title: "Email from a Recruiter",
    body: "Forwarded briefs work. More text gives a fairer score.",
  },
  {
    title: "Internship or Campus Call",
    body: "NGO and attachment briefs count. Match them the same way as a full-time role.",
  },
]

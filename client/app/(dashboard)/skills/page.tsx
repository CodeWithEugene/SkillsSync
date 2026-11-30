import { requireAuth } from "@server/lib/supabase-auth"
import { getExtractedSkills } from "@server/lib/db"
import { SkillsGrid } from "@/components/skills/skills-grid"
import { SkillBlockchainPanel } from "@/components/skills/skill-blockchain-panel"
import { CategoryBarChart, SkillMixChart } from "@/components/charts/skill-charts"
import { PageHeader } from "@/components/ui/page-header"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Skills" }

export default async function SkillsPage() {
  const user = await requireAuth()
  const skills = await getExtractedSkills(user.id)

  return (
    <div className="space-y-8">
      <PageHeader
        title="Skills You Have"
        description="Quoted from your uploaded proof — not from a CV you typed. Add another file to grow this list."
        actions={
          <Button asChild>
            <Link href="/evidence?upload=1">Add Proof</Link>
          </Button>
        }
      />
      {skills.length > 0 ? (
        <>
          <SkillBlockchainPanel skills={skills} />
          <div className="grid gap-4 lg:grid-cols-2">
            <SkillMixChart skills={skills} />
            <CategoryBarChart skills={skills} />
          </div>
        </>
      ) : null}
      <SkillsGrid skills={skills} />
    </div>
  )
}

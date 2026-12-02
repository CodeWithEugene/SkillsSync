import { getPublicUserProfile } from "@server/lib/db"
import { notFound } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Code2, Heart, Repeat2 } from "lucide-react"
import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"

interface PageProps {
  params: Promise<{ userId: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { userId } = await params
  const profile = await getPublicUserProfile(userId)
  if (!profile) return { title: "Profile Not Found", robots: { index: false } }
  const goal = profile.careerGoal ?? "their next role"
  return pageMetadata({
    title: `Skills Profile for ${goal}`,
    description: `A SkillsSync skills profile working toward ${goal}, showing ${profile.skills.length} skills and the path to the role.`,
    path: `/p/${userId}`,
  })
}

const EYEBROW = "text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase"

const TYPE_CONFIG = {
  technical: {
    icon: Code2,
    color: "text-info",
    bg: "bg-info/10",
    border: "border-info/30",
    label: "Technical",
  },
  soft: {
    icon: Heart,
    color: "text-primary",
    bg: "bg-primary/10",
    border: "border-primary/30",
    label: "Soft",
  },
  transferable: {
    icon: Repeat2,
    color: "text-success",
    bg: "bg-success/10",
    border: "border-success/30",
    label: "Transferable",
  },
} as const

export default async function PublicProfilePage({ params }: PageProps) {
  const { userId } = await params
  const profile = await getPublicUserProfile(userId)
  if (!profile) notFound()
  const safeProfile = profile!

  const skillsByType = {
    technical: safeProfile.skills.filter((s) => s.skillType === "technical"),
    soft: safeProfile.skills.filter((s) => s.skillType === "soft"),
    transferable: safeProfile.skills.filter((s) => s.skillType === "transferable"),
  }

  function groupByCategory(skills: typeof safeProfile.skills) {
    const map: Record<string, string[]> = {}
    for (const s of skills) {
      const cat = s.category ?? "General"
      if (!map[cat]) map[cat] = []
      map[cat].push(s.skillName)
    }
    return map
  }

  return (
    <main className="landing-shell flex min-h-[calc(100svh-4rem)] flex-col gap-12 py-10 sm:gap-16 sm:py-14">
        <header className="text-center">
          <p className={EYEBROW}>Skills Profile</p>
          {safeProfile.careerGoal && (
            <h1 className="mx-auto mt-3 max-w-[22ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
              {safeProfile.careerGoal}
            </h1>
          )}
          {safeProfile.skillGoal && (
            <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">{safeProfile.skillGoal}</p>
          )}
          {safeProfile.currentStudy && (
            <p className="mt-2 text-sm text-landing-muted">{safeProfile.currentStudy}</p>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
            {(["technical", "soft", "transferable"] as const).map((type) => {
              const cfg = TYPE_CONFIG[type]
              const count = skillsByType[type].length
              if (!count) return null
              return (
                <Badge
                  key={type}
                  variant="outline"
                  className={`font-normal normal-case tracking-normal text-xs ${cfg.bg} ${cfg.color} ${cfg.border}`}
                >
                  <cfg.icon className="size-3 mr-1" />
                  {count} {cfg.label}
                </Badge>
              )
            })}
          </div>
        </header>

        {/* Readiness */}
        {safeProfile.guidance && (
          <section className="scroll-soft space-y-4 border-t border-border pt-10 sm:pt-14">
            <p className={EYEBROW}>Career Readiness</p>
            <div className="grid sm:grid-cols-12 gap-5 items-start">
              <p className="sm:col-span-3 text-6xl font-bold tracking-[-0.045em] tabular leading-none text-brand-blue sm:text-7xl">
                {safeProfile.guidance.readinessScore}
                <span className="text-2xl text-landing-muted font-normal tracking-normal">/100</span>
              </p>
              <p className="sm:col-span-9 max-w-[75ch] text-pretty text-base leading-relaxed text-landing-muted sm:text-lg">
                {safeProfile.guidance.summary}
              </p>
            </div>
            {safeProfile.guidance.strengths.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {safeProfile.guidance.strengths.map((s) => (
                  <Badge
                    key={s}
                    variant="outline"
                    className="font-normal normal-case tracking-normal text-xs bg-success/5 text-success border-success/30"
                  >
                    {s}
                  </Badge>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Skills by type */}
        {(["technical", "soft", "transferable"] as const).map((type) => {
          const cfg = TYPE_CONFIG[type]
          const grouped = groupByCategory(skillsByType[type])
          const categories = Object.keys(grouped)
          if (!categories.length) return null

          return (
            <section key={type} className="space-y-4">
              <div className="flex items-baseline gap-3 border-b border-border pb-2">
                <h2 className="text-3xl leading-tight font-bold tracking-tight normal-case">{cfg.label} Skills</h2>
                <span className="font-mono text-sm tabular text-landing-muted">
                  {String(skillsByType[type].length).padStart(2, "0")}
                </span>
              </div>
              <div className="space-y-4">
                {categories.map((cat) => (
                  <div key={cat}>
                    <p className="mb-2 text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">
                      {cat}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {grouped[cat].map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="font-normal normal-case tracking-normal text-xs"
                        >
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )
        })}
    </main>
  )
}

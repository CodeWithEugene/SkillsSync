"use client"

import type { ExtractedSkill } from "@server/lib/db"
import { SkillCard } from "./skill-card"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, Code2, Heart, Repeat2 } from "lucide-react"
import { useState } from "react"
import {
  CHIP_ON_LOGO,
  ChipRow,
  LOGO_FILL,
  namesForType,
  uniqueSkillNames,
} from "@/components/dashboard/page-fill"
import { cn } from "@/lib/utils"

interface SkillsGridProps {
  skills: ExtractedSkill[]
}

type Tab = "all" | "technical" | "soft" | "transferable"

const TABS: {
  key: Tab
  label: string
  icon: React.ElementType
  blurb: string
}[] = [
  { key: "all", label: "All Skills", icon: Lightbulb, blurb: "Quoted from your files" },
  { key: "technical", label: "Technical", icon: Code2, blurb: "Tools, languages, methods" },
  { key: "soft", label: "Soft Skills", icon: Heart, blurb: "How you work with people" },
  { key: "transferable", label: "Transferable", icon: Repeat2, blurb: "Carry across roles" },
]

function samplesForTab(skills: ExtractedSkill[], tab: Tab) {
  if (tab === "all") return uniqueSkillNames(skills, 1).names
  return namesForType(skills, tab, 1).names
}

export function SkillsGrid({ skills }: SkillsGridProps) {
  const [activeTab, setActiveTab] = useState<Tab>("all")

  if (skills.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Lightbulb className="mx-auto size-12 text-muted-foreground" />
          <p className="mt-4 text-lg font-medium">No skills extracted yet</p>
          <p className="text-sm text-muted-foreground">
            Upload coursework on Documents to extract skills from your files.
          </p>
        </CardContent>
      </Card>
    )
  }

  const filtered = activeTab === "all" ? skills : skills.filter((s) => s.skillType === activeTab)

  const skillsByCategory = filtered.reduce(
    (acc, skill) => {
      const cat = skill.category || "Other"
      if (!acc[cat]) acc[cat] = []
      acc[cat].push(skill)
      return acc
    },
    {} as Record<string, ExtractedSkill[]>,
  )

  const counts = {
    all: skills.length,
    technical: skills.filter((s) => s.skillType === "technical").length,
    soft: skills.filter((s) => s.skillType === "soft").length,
    transferable: skills.filter((s) => s.skillType === "transferable").length,
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          const count = counts[tab.key]
          const samples = samplesForTab(skills, tab.key)
          return (
            <button
              key={tab.key}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex min-h-[10.5rem] min-w-0 flex-col gap-1.5 overflow-hidden rounded-xl border p-4 text-left transition-shadow",
                LOGO_FILL,
                isActive
                  ? "ring-2 ring-white ring-offset-2 ring-offset-background"
                  : "hover:ring-1 hover:ring-white/50",
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                <div className="shrink-0 rounded-lg bg-white/15 p-2">
                  <Icon className="size-4 text-white" />
                </div>
                <p className="truncate text-xs font-medium text-white/80">{tab.label}</p>
              </div>
              <p className="truncate text-2xl font-semibold tabular-nums tracking-tight">{count}</p>
              <p className="line-clamp-2 text-xs leading-snug text-white/75">{tab.blurb}</p>
              {samples.length > 0 ? (
                <div className="mt-auto min-w-0 pt-1">
                  <ChipRow labels={samples} badgeClassName={CHIP_ON_LOGO} />
                </div>
              ) : (
                <p className="mt-auto truncate text-xs text-white/65">None extracted yet</p>
              )}
            </button>
          )
        })}
      </div>

      {Object.keys(skillsByCategory).length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No {activeTab} skills found yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(skillsByCategory)
            .sort((a, b) => b[1].length - a[1].length)
            .map(([category, categorySkills]) => (
              <div key={category}>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold">{category}</h3>
                  <Badge variant="secondary" className="rounded-full text-xs">
                    {categorySkills.length}
                  </Badge>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {categorySkills.map((skill) => (
                    <SkillCard key={skill.id} skill={skill} />
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  )
}

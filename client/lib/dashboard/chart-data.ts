import type { Course, ExtractedSkill, SkillHistory } from "@server/lib/db"

function countSkillTypes(skills: ExtractedSkill[]) {
  return {
    technical: skills.filter((s) => s.skillType === "technical").length,
    soft: skills.filter((s) => s.skillType === "soft").length,
    transferable: skills.filter((s) => s.skillType === "transferable").length,
  }
}

export type MixSlice = {
  type: "technical" | "soft" | "transferable"
  count: number
  fill: string
}

export type GapBarRow = {
  importance: string
  count: number
}

export type CategoryBarRow = {
  category: string
  count: number
}

export type GrowthPoint = {
  date: string
  recordedAt: string
  total: number
  technical: number
  soft: number
  transferable: number
}

export type GrowthRange = "90d" | "30d" | "7d"

export type CourseSlice = {
  status: "planned" | "enrolled" | "completed"
  count: number
  fill: string
}

const IMPORTANCE_ORDER = ["critical", "high", "medium", "low"] as const

export function normalizeImportance(raw: string): (typeof IMPORTANCE_ORDER)[number] {
  const value = raw.trim().toLowerCase()
  if (value.includes("critical") || value.includes("must")) return "critical"
  if (value.includes("high") || value.includes("important")) return "high"
  if (value.includes("low") || value.includes("nice")) return "low"
  return "medium"
}

export function skillMixData(skills: ExtractedSkill[]): MixSlice[] {
  const counts = countSkillTypes(skills)
  return (
    [
      { type: "technical", count: counts.technical, fill: "var(--color-technical)" },
      { type: "soft", count: counts.soft, fill: "var(--color-soft)" },
      { type: "transferable", count: counts.transferable, fill: "var(--color-transferable)" },
    ] as MixSlice[]
  ).filter((slice) => slice.count > 0)
}

export function gapImportanceData(gaps: Array<{ importance: string }>): GapBarRow[] {
  const buckets: Record<(typeof IMPORTANCE_ORDER)[number], number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  }
  for (const gap of gaps) {
    buckets[normalizeImportance(gap.importance)] += 1
  }
  return IMPORTANCE_ORDER.map((importance) => ({ importance, count: buckets[importance] })).filter(
    (row) => row.count > 0,
  )
}

export function categoryBarData(skills: ExtractedSkill[], limit = 8): CategoryBarRow[] {
  const map = new Map<string, number>()
  for (const skill of skills) {
    const category = skill.category?.trim() || "Other"
    map.set(category, (map.get(category) ?? 0) + 1)
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([category, count]) => ({ category, count }))
}

export function skillGrowthData(history: SkillHistory[]): GrowthPoint[] {
  return history.map((entry) => ({
    date: new Date(entry.recordedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    recordedAt: entry.recordedAt,
    total: entry.snapshot.total,
    technical: entry.snapshot.technical,
    soft: entry.snapshot.soft,
    transferable: entry.snapshot.transferable,
  }))
}

export function currentGrowthPoint(skills: ExtractedSkill[], at = new Date()): GrowthPoint {
  const counts = countSkillTypes(skills)
  return {
    date: at.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
    recordedAt: at.toISOString(),
    total: skills.length,
    technical: counts.technical,
    soft: counts.soft,
    transferable: counts.transferable,
  }
}

export function skillGrowthSeries(history: SkillHistory[], skills: ExtractedSkill[]): GrowthPoint[] {
  const fromHistory = skillGrowthData(history)
  if (fromHistory.length > 0) return fromHistory
  if (skills.length === 0) return []
  return [currentGrowthPoint(skills)]
}

export function filterGrowthByRange(points: GrowthPoint[], range: GrowthRange, now = Date.now()): GrowthPoint[] {
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90
  const cutoff = now - days * 24 * 60 * 60 * 1000
  const filtered = points.filter((point) => new Date(point.recordedAt).getTime() >= cutoff)
  return filtered.length > 0 ? filtered : points
}

export function courseStatusData(courses: Course[]): CourseSlice[] {
  const counts = {
    planned: courses.filter((c) => c.status === "planned").length,
    enrolled: courses.filter((c) => c.status === "enrolled").length,
    completed: courses.filter((c) => c.status === "completed").length,
  }
  return (
    [
      { status: "planned", count: counts.planned, fill: "var(--color-planned)" },
      { status: "enrolled", count: counts.enrolled, fill: "var(--color-enrolled)" },
      { status: "completed", count: counts.completed, fill: "var(--color-completed)" },
    ] as CourseSlice[]
  ).filter((slice) => slice.count > 0)
}

import { describe, expect, it } from "vitest"
import {
  categoryBarData,
  courseStatusData,
  gapImportanceData,
  normalizeImportance,
  filterGrowthByRange,
  skillGrowthData,
  skillGrowthSeries,
  skillMixData,
} from "./chart-data"
import type { Course, ExtractedSkill, SkillHistory } from "@server/lib/db"

function skill(partial: Partial<ExtractedSkill> & Pick<ExtractedSkill, "skillName" | "skillType">): ExtractedSkill {
  return {
    id: partial.id ?? partial.skillName,
    userId: "u",
    documentId: "d",
    category: partial.category ?? null,
    confidenceScore: null,
    evidenceText: null,
    createdAt: "2026-01-01",
    ...partial,
  }
}

describe("chart-data", () => {
  it("builds a skill mix pie from types", () => {
    const data = skillMixData([
      skill({ skillName: "Python", skillType: "technical" }),
      skill({ skillName: "Python", skillType: "technical" }),
      skill({ skillName: "Writing", skillType: "soft" }),
    ])
    expect(data).toEqual([
      { type: "technical", count: 2, fill: "var(--color-technical)" },
      { type: "soft", count: 1, fill: "var(--color-soft)" },
    ])
  })

  it("buckets gap importance", () => {
    expect(normalizeImportance("Must-have")).toBe("critical")
    expect(gapImportanceData([{ importance: "high" }, { importance: "High" }, { importance: "nice to have" }])).toEqual([
      { importance: "high", count: 2 },
      { importance: "low", count: 1 },
    ])
  })

  it("ranks skill categories", () => {
    expect(
      categoryBarData([
        skill({ skillName: "A", skillType: "technical", category: "Data" }),
        skill({ skillName: "B", skillType: "technical", category: "Data" }),
        skill({ skillName: "C", skillType: "soft", category: null }),
      ]),
    ).toEqual([
      { category: "Data", count: 2 },
      { category: "Other", count: 1 },
    ])
  })

  it("maps skill history to growth points", () => {
    const history: SkillHistory[] = [
      {
        id: "1",
        userId: "u",
        documentId: "d",
        recordedAt: "2026-03-02T00:00:00.000Z",
        snapshot: { technical: 4, soft: 1, transferable: 2, total: 7, topCategories: [] },
      },
    ]
    const [point] = skillGrowthData(history)
    expect(point.total).toBe(7)
    expect(point.technical).toBe(4)
    expect(point.recordedAt).toBe("2026-03-02T00:00:00.000Z")
    expect(point.date).toMatch(/Mar/)
  })

  it("falls back to the current inventory when history is empty", () => {
    const [point] = skillGrowthSeries([], [
      skill({ skillName: "Python", skillType: "technical" }),
      skill({ skillName: "Writing", skillType: "soft" }),
    ])
    expect(point.total).toBe(2)
    expect(point.technical).toBe(1)
    expect(point.soft).toBe(1)
  })

  it("keeps all points when a range would empty the series", () => {
    const points = skillGrowthData([
      {
        id: "1",
        userId: "u",
        documentId: "d",
        recordedAt: "2026-01-01T00:00:00.000Z",
        snapshot: { technical: 2, soft: 0, transferable: 0, total: 2, topCategories: [] },
      },
    ])
    expect(filterGrowthByRange(points, "7d", Date.parse("2026-08-29T00:00:00.000Z"))).toEqual(points)
  })

  it("builds course status slices", () => {
    const courses = [
      { status: "planned" },
      { status: "planned" },
      { status: "completed" },
    ] as Course[]
    expect(courseStatusData(courses).map((s) => s.status)).toEqual(["planned", "completed"])
  })
})

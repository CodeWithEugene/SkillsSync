"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { categoryBarData, gapImportanceData, skillMixData } from "@/lib/dashboard/chart-data"
import type { ExtractedSkill } from "@server/lib/db"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts"

const MIX_CONFIG = {
  technical: { label: "Technical", color: "var(--chart-1)" },
  soft: { label: "Soft", color: "var(--chart-2)" },
  transferable: { label: "Transferable", color: "var(--chart-3)" },
} satisfies ChartConfig

const GAP_CONFIG = {
  count: { label: "Gaps", color: "var(--chart-1)" },
} satisfies ChartConfig

const CATEGORY_CONFIG = {
  count: { label: "Skills", color: "var(--chart-1)" },
} satisfies ChartConfig

export function SkillMixChart({ skills }: { skills: ExtractedSkill[] }) {
  const data = skillMixData(skills)
  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Skill Mix</CardTitle>
        <CardDescription>Technical, soft, and transferable — from your proof.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={MIX_CONFIG} className="mx-auto aspect-square max-h-[240px]">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="type" />} />
            <Pie data={data} dataKey="count" nameKey="type" innerRadius={52} strokeWidth={4}>
              {data.map((slice) => (
                <Cell key={slice.type} fill={`var(--color-${slice.type})`} />
              ))}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="type" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function GapImportanceChart({ gaps }: { gaps: Array<{ importance: string }> }) {
  const data = gapImportanceData(gaps)
  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Gaps by Importance</CardTitle>
        <CardDescription>What this role still needs, stacked by how badly it needs it.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={GAP_CONFIG} className="min-h-[220px] w-full">
          <BarChart accessibilityLayer data={data} layout="vertical" margin={{ left: 12 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis
              dataKey="importance"
              type="category"
              tickLine={false}
              axisLine={false}
              width={72}
              tickFormatter={(value) => String(value).replace(/^\w/, (c) => c.toUpperCase())}
            />
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function CategoryBarChart({ skills }: { skills: ExtractedSkill[] }) {
  const data = categoryBarData(skills)
  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Top Categories</CardTitle>
        <CardDescription>Where your extracted skills cluster.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={CATEGORY_CONFIG} className="min-h-[240px] w-full">
          <BarChart accessibilityLayer data={data} layout="vertical" margin={{ left: 8 }}>
            <CartesianGrid horizontal={false} />
            <XAxis type="number" hide />
            <YAxis
              dataKey="category"
              type="category"
              tickLine={false}
              axisLine={false}
              width={96}
              tickFormatter={(value) => (String(value).length > 14 ? `${String(value).slice(0, 14)}…` : String(value))}
            />
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Bar dataKey="count" fill="var(--color-count)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

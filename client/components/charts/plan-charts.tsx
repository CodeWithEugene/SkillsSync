"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { courseStatusData } from "@/lib/dashboard/chart-data"
import type { Course } from "@server/lib/db"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from "recharts"

const COURSE_CONFIG = {
  planned: { label: "Planned", color: "var(--chart-4)" },
  enrolled: { label: "Enrolled", color: "var(--chart-1)" },
  completed: { label: "Completed", color: "var(--chart-3)" },
} satisfies ChartConfig

const MATCH_CONFIG = {
  matched: { label: "Matched", color: "var(--chart-3)" },
  missing: { label: "Missing", color: "var(--chart-5)" },
  score: { label: "Match", color: "var(--chart-1)" },
} satisfies ChartConfig

export function CourseStatusChart({ courses }: { courses: Course[] }) {
  const data = courseStatusData(courses)
  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Course Progress</CardTitle>
        <CardDescription>Planned, enrolled, and completed on your plan.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={COURSE_CONFIG} className="mx-auto aspect-square max-h-[240px]">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="status" />} />
            <Pie data={data} dataKey="count" nameKey="status" innerRadius={52} strokeWidth={4}>
              {data.map((slice) => (
                <Cell key={slice.status} fill={`var(--color-${slice.status})`} />
              ))}
            </Pie>
            <ChartLegend content={<ChartLegendContent nameKey="status" />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function MatchRadialChart({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score))
  const data = [
    { name: "score", count: clamped, fill: "var(--color-score)" },
        { name: "rest", count: 100 - clamped, fill: "var(--muted)" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Match Score</CardTitle>
        <CardDescription>How this posting lines up with skills from your proof.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={MATCH_CONFIG} className="mx-auto aspect-square max-h-[220px]">
          <PieChart>
            <Pie data={data} dataKey="count" nameKey="name" innerRadius={62} strokeWidth={0} startAngle={90} endAngle={-270}>
              {data.map((slice) => (
                <Cell key={slice.name} fill={slice.fill} />
              ))}
            </Pie>
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-foreground text-3xl font-semibold"
            >
              {clamped}
            </text>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

export function MatchSplitChart({ matched, missing }: { matched: number; missing: number }) {
  const data = [
    { name: "matched", count: matched, fill: "var(--color-matched)" },
    { name: "missing", count: missing, fill: "var(--color-missing)" },
  ].filter((row) => row.count > 0)
  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Matched vs Missing</CardTitle>
        <CardDescription>Counts from this posting, not a typed CV.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={MATCH_CONFIG} className="min-h-[180px] w-full">
          <BarChart accessibilityLayer data={data} margin={{ left: 8, right: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => (value === "matched" ? "Matched" : "Missing")}
            />
            <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="name" />} />
            <Bar dataKey="count" radius={4}>
              {data.map((row) => (
                <Cell key={row.name} fill={row.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

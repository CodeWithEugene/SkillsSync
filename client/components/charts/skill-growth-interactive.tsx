"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  filterGrowthByRange,
  skillGrowthSeries,
  type GrowthRange,
} from "@/lib/dashboard/chart-data"
import type { ExtractedSkill, SkillHistory } from "@server/lib/db"

const chartConfig = {
  skills: { label: "Skills" },
  technical: { label: "Technical", color: "var(--chart-1)" },
  soft: { label: "Soft", color: "var(--chart-2)" },
  transferable: { label: "Transferable", color: "var(--chart-3)" },
} satisfies ChartConfig

function formatDay(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export function SkillGrowthInteractive({
  history,
  skills,
}: {
  history: SkillHistory[]
  skills: ExtractedSkill[]
}) {
  const [timeRange, setTimeRange] = React.useState<GrowthRange>("90d")
  const uid = React.useId().replace(/:/g, "")
  const series = React.useMemo(() => skillGrowthSeries(history, skills), [history, skills])
  const filtered = React.useMemo(
    () => filterGrowthByRange(series, timeRange),
    [series, timeRange],
  )

  if (series.length === 0) return null

  const rangeLabel =
    timeRange === "7d" ? "Last 7 Days" : timeRange === "30d" ? "Last 30 Days" : "Last 3 Months"

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>Skills Over Time</CardTitle>
          <CardDescription>How Your Inventory Grew Across {rangeLabel}</CardDescription>
        </div>
        <Select value={timeRange} onValueChange={(value) => setTimeRange(value as GrowthRange)}>
          <SelectTrigger
            className="w-[160px] rounded-lg sm:ml-auto"
            aria-label="Select a Time Range"
            size="sm"
          >
            <SelectValue placeholder="Last 3 Months" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="90d" className="rounded-lg">
              Last 3 Months
            </SelectItem>
            <SelectItem value="30d" className="rounded-lg">
              Last 30 Days
            </SelectItem>
            <SelectItem value="7d" className="rounded-lg">
              Last 7 Days
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
          <AreaChart data={filtered}>
            <defs>
              <linearGradient id={`fillTechnical-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-technical)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-technical)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id={`fillSoft-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-soft)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-soft)" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id={`fillTransferable-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-transferable)" stopOpacity={0.8} />
                <stop offset="95%" stopColor="var(--color-transferable)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="recordedAt"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={formatDay}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => formatDay(String(value))}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="soft"
              type="natural"
              fill={`url(#fillSoft-${uid})`}
              stroke="var(--color-soft)"
              stackId="a"
            />
            <Area
              dataKey="technical"
              type="natural"
              fill={`url(#fillTechnical-${uid})`}
              stroke="var(--color-technical)"
              stackId="a"
            />
            <Area
              dataKey="transferable"
              type="natural"
              fill={`url(#fillTransferable-${uid})`}
              stroke="var(--color-transferable)"
              stackId="a"
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

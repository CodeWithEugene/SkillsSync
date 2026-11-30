"use client"

import { useCallback, useMemo, useSyncExternalStore } from "react"
import Link from "next/link"
import { Check, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

export type RoadmapMove = {
  id: string
  title: string
  explainer: string
  href?: string
  hrefLabel?: string
}

type CareerRoadmapProps = {
  target: string
  recommendations: string[]
}

const STORAGE_KEY = "skillssync.roadmap-checks"
const EMPTY: Record<string, boolean> = {}

let memory: Record<string, boolean> | null = null
const listeners = new Set<() => void>()

function readStorage(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, boolean>
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch {
    return {}
  }
}

function getChecks() {
  if (!memory) memory = typeof window === "undefined" ? {} : readStorage()
  return memory
}

function setChecks(next: Record<string, boolean>) {
  memory = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    /* ignore quota */
  }
  listeners.forEach((listen) => listen())
}

function subscribe(listen: () => void) {
  listeners.add(listen)
  return () => listeners.delete(listen)
}

function moveId(text: string) {
  let hash = 0
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0
  return `m${Math.abs(hash).toString(36)}`
}

function parseRecommendation(rec: string, target: string): Omit<RoadmapMove, "id"> {
  const dash = rec.split(/\s+[—–]\s+/)
  if (dash.length >= 2) {
    return { title: dash[0].trim(), explainer: dash.slice(1).join(" — ").trim() }
  }
  const colon = rec.indexOf(": ")
  if (colon > 12 && colon < 72) {
    return { title: rec.slice(0, colon).trim(), explainer: rec.slice(colon + 2).trim() }
  }
  return {
    title: rec.trim(),
    explainer: `A concrete next step toward ${target}. Tick this when it is done so the roadmap tracks your progress.`,
  }
}

function RoadmapNode({
  move,
  side,
  done,
  onToggle,
  isLast,
}: {
  move: RoadmapMove
  side: "left" | "right"
  done: boolean
  onToggle: () => void
  isLast: boolean
}) {
  const left = side === "left"

  return (
    <li className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,1fr)]">
      {!isLast ? (
        <span
          aria-hidden
          className="absolute top-8 bottom-0 w-px bg-border left-[1.125rem] md:left-1/2 md:-translate-x-1/2"
        />
      ) : null}

      <div className="relative z-10 flex justify-center pt-4 md:col-start-2 md:row-start-1">
        <span
          className={cn(
            "size-3.5 rounded-full border-2 bg-background",
            done ? "border-[#0190fe] bg-[#0190fe]" : "border-muted-foreground/35",
          )}
        />
      </div>

      <div
        className={cn(
          "pb-7 pl-3 md:pl-0 md:row-start-1",
          left ? "md:col-start-1 md:pr-5 md:text-right" : "md:col-start-3 md:pl-5",
        )}
      >
        <article
          tabIndex={0}
          className={cn(
            "group rounded-xl border bg-card p-4 shadow-sm transition-colors outline-none",
            "hover:border-[#0190fe] focus-within:border-[#0190fe] focus-visible:border-[#0190fe]",
            done && "border-[#0190fe]/45 bg-[#0190fe]/[0.06]",
          )}
        >
          <div className={cn("flex items-start gap-3", left && "md:flex-row-reverse")}>
            <button
              type="button"
              onClick={onToggle}
              aria-pressed={done}
              aria-label={done ? `Mark “${move.title}” as not done` : `Mark “${move.title}” as done`}
              className={cn(
                "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-all",
                "opacity-60 group-hover:opacity-100 group-focus-within:opacity-100",
                done
                  ? "border-[#0190fe] bg-[#0190fe] text-white opacity-100"
                  : "border-muted-foreground/40 text-transparent hover:border-[#0190fe] hover:text-[#0190fe]",
              )}
            >
              <Check className="size-3.5" strokeWidth={3} />
            </button>
            <div className="min-w-0 flex-1">
              <p className={cn("text-sm font-semibold leading-snug", done && "text-[#0190fe]")}>
                {move.title}
              </p>
              <p
                className={cn(
                  "text-xs leading-relaxed text-muted-foreground",
                  "grid grid-rows-[1fr] opacity-100 mt-2 md:mt-0 md:grid-rows-[0fr] md:opacity-0",
                  "md:group-hover:mt-2 md:group-hover:grid-rows-[1fr] md:group-hover:opacity-100",
                  "md:group-focus-within:mt-2 md:group-focus-within:grid-rows-[1fr] md:group-focus-within:opacity-100",
                )}
              >
                <span className="min-h-0 overflow-hidden">{move.explainer}</span>
              </p>
              {move.href ? (
                <Link
                  href={move.href}
                  className={cn(
                    "text-xs font-medium text-[#0190fe] underline-offset-4 hover:underline",
                    "grid grid-rows-[1fr] opacity-100 mt-2 md:mt-0 md:grid-rows-[0fr] md:opacity-0",
                    "md:group-hover:mt-2 md:group-hover:grid-rows-[1fr] md:group-hover:opacity-100",
                    "md:group-focus-within:mt-2 md:group-focus-within:grid-rows-[1fr] md:group-focus-within:opacity-100",
                  )}
                >
                  <span className="min-h-0 overflow-hidden">{move.hrefLabel ?? "Open"}</span>
                </Link>
              ) : null}
            </div>
          </div>
        </article>
      </div>
    </li>
  )
}

export function CareerRoadmap({ target, recommendations }: CareerRoadmapProps) {
  const checks = useSyncExternalStore(subscribe, getChecks, () => EMPTY)

  const moves = useMemo<RoadmapMove[]>(() => {
    const parsed = recommendations.map((rec) => ({
      id: moveId(rec),
      ...parseRecommendation(rec, target),
    }))
    parsed.push({
      id: "match-job",
      title: "Match a job posting",
      explainer:
        "Paste a real posting. SkillSync scores it against skills extracted from your coursework — not a CV you typed.",
      href: "/jobs",
      hrefLabel: "Open Job Match",
    })
    return parsed
  }, [recommendations, target])

  const toggle = useCallback((id: string) => {
    const current = getChecks()
    setChecks({ ...current, [id]: !current[id] })
  }, [])

  const doneCount = moves.filter((m) => checks[m.id]).length

  if (recommendations.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">
          After the first extract, this becomes a career roadmap — actions branching off a path to{" "}
          {target}.
        </p>
      </div>
    )
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#0190fe]">
            Skill → job path
          </p>
          <h2 className="text-lg font-semibold tracking-tight">Career roadmap</h2>
          <p className="text-sm text-muted-foreground">
            Hover a branch for why it matters. Tick it when the move is done.
          </p>
        </div>
        <p className="text-xs tabular-nums text-muted-foreground">
          {doneCount} / {moves.length} complete
        </p>
      </div>

      <ol className="relative mx-auto max-w-3xl">
        <li className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,1fr)]">
          <span
            aria-hidden
            className="absolute top-8 bottom-0 w-px bg-border left-[1.125rem] md:left-1/2 md:-translate-x-1/2"
          />
          <div className="relative z-10 flex justify-center md:col-start-2">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#0190fe] text-white">
              <MapPin className="size-3.5" />
            </span>
          </div>
          <p className="col-span-2 pb-6 pl-3 pt-1.5 text-sm font-medium md:col-span-3 md:pl-0 md:text-center">
            You → {target}
          </p>
        </li>

        {moves.map((move, i) => (
          <RoadmapNode
            key={move.id}
            move={move}
            side={i % 2 === 0 ? "left" : "right"}
            done={Boolean(checks[move.id])}
            onToggle={() => toggle(move.id)}
            isLast={i === moves.length - 1}
          />
        ))}
      </ol>
    </section>
  )
}

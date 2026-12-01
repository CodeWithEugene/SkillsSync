"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Search } from "lucide-react"
import { CAREER_PATHS, INDUSTRIES } from "@/components/paths/career-paths"

export function PathsBrowser({ initialIndustry }: { initialIndustry: string | null }) {
  const [industry, setIndustry] = useState<string | null>(initialIndustry)
  const [query, setQuery] = useState("")

  const q = query.trim().toLowerCase()
  const shown = CAREER_PATHS.filter(
    (p) =>
      (!industry || p.industry === industry) &&
      (!q || [p.title, p.summary, ...p.skills].some((t) => t.toLowerCase().includes(q))),
  )

  return (
    <div className="mt-8 sm:mt-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Filter by industry" className="flex flex-wrap gap-2">
          {[null, ...INDUSTRIES].map((name) => (
            <button
              key={name ?? "all"}
              type="button"
              aria-pressed={industry === name}
              onClick={() => setIndustry(name)}
              className="pill min-h-10 border border-brand-blue/40 px-4 py-2 text-sm text-foreground hover:border-brand-blue aria-pressed:bg-brand-blue aria-pressed:text-white"
            >
              {name ?? "All Industries"}
            </button>
          ))}
        </div>
        <label className="relative block w-full lg:max-w-xs">
          <span className="sr-only">Search careers or skills</span>
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-landing-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search careers or skills"
            className="w-full rounded-full border border-border bg-background py-2.5 pr-4 pl-10 text-sm focus:border-brand-blue focus:outline-none"
          />
        </label>
      </div>

      <p aria-live="polite" className="mt-5 text-sm text-landing-muted">
        {shown.length} {shown.length === 1 ? "career path" : "career paths"}
      </p>

      <ul className="scroll-soft mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 xl:gap-4">
        {shown.map((p) => (
          <li key={p.title} className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground sm:p-6">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">{p.industry}</p>
            <h2 className="text-2xl leading-tight font-bold tracking-tight normal-case">{p.title}</h2>
            <p className="text-sm leading-snug text-landing-muted">{p.summary}</p>
            <p className="text-sm leading-snug"><span className="font-semibold">Why now. </span>{p.whyNow}</p>
            <ul aria-label={`Skills for ${p.title}`} className="flex flex-wrap gap-1.5">
              {p.skills.map((s) => (
                <li key={s} className="rounded-full bg-brand-blue/10 px-2.5 py-1 text-xs font-medium text-foreground">{s}</li>
              ))}
            </ul>
            <Link href="/auth/register" className="pill pill-ink mt-auto w-full py-2.5 text-sm leading-5 font-bold">
              See My Skill Gap <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="mt-6 text-base text-landing-muted">No career paths match that search. Try another skill or industry.</p>
      )}
    </div>
  )
}

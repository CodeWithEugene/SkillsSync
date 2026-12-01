"use client"

import { useState } from "react"
import { ArrowUpRight, BookOpen, Code2, Megaphone, PackageCheck } from "lucide-react"

const paths = [
  {
    role: "Web Developer", icon: Code2, focus: "Accessible forms",
    startingPoint: "You build pages with HTML and CSS.",
    lesson: "Learn to connect each input with a label and a useful error message.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_forms", provider: "MDN",
    practice: "Build a signup form you can complete using only the keyboard.",
    proof: "Share the form and a short recording of how you recover from a typing mistake.",
  },
  {
    role: "Content Marketer", icon: Megaphone, focus: "Campaign planning",
    startingPoint: "You write social posts for a shop.",
    lesson: "Learn to connect a customer question, an audience and a campaign goal.",
    url: "https://academy.hubspot.com/courses/content-marketing", provider: "HubSpot Academy",
    practice: "Plan three posts that answer one customer question in different ways.",
    proof: "Share a one page campaign brief and explain how you would measure the result.",
  },
  {
    role: "Procurement Officer", icon: PackageCheck, focus: "Supplier evaluation",
    startingPoint: "You track deliveries and check stock.",
    lesson: "Learn how buyers weigh the price, lead time and reliability of competing bids.",
    url: "https://www.disasterready.org/procurement-logistics-certificate", provider: "DisasterReady",
    practice: "Compare three sample quotations for the same supply order.",
    proof: "Share your comparison sheet and a short note defending your choice of supplier.",
  },
]

export function RoadmapPreview() {
  const [selected, select] = useState(0)
  const path = paths[selected]

  return (
    <section id="roadmap-preview" aria-labelledby="roadmap-heading" className="mt-8 scroll-mt-14 px-3 pb-4 sm:mt-12 sm:scroll-mt-16 sm:px-6 sm:pb-8">
      <div className="scroll-soft relative isolate mx-auto max-w-[100rem] overflow-hidden rounded-2xl border border-brand-blue/10 bg-brand-blue/[0.12] px-3 pt-10 text-center text-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.5)] backdrop-blur-xl sm:rounded-3xl sm:px-10 sm:pt-16 dark:border-brand-blue/10 dark:bg-brand-blue/[0.12] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]">
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 left-[10%] -z-10 size-[28rem] rounded-full bg-brand-blue/35 blur-3xl dark:bg-brand-blue/40" />
        <span aria-hidden="true" className="pointer-events-none absolute top-1/3 right-[5%] -z-10 size-[22rem] rounded-full bg-brand-blue/25 blur-3xl dark:bg-brand-blue/30" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 -left-16 -z-10 size-[26rem] rounded-full bg-brand-blue/20 blur-3xl dark:bg-brand-blue/25" />
        <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Inside a SkillsSync roadmap</p>
        <h2 id="roadmap-heading" className="mt-4 text-balance text-[clamp(3.25rem,1.4rem+8vw,8.5rem)] leading-[0.98] font-bold tracking-[-0.04em] normal-case">A Skill at a Time.</h2>
        <p className="mx-auto mt-4 max-w-5xl text-balance text-base leading-relaxed text-landing-muted lg:text-xl">
          Choose a role to see which skill to learn first and why it matters on the job.{" "}
          <span className="lg:block">Follow a lesson, try a practical task and build a work sample for your next interview.</span>
        </p>

        <div className="mx-auto mt-7 max-w-6xl overflow-hidden rounded-t-2xl border border-b-0 border-border bg-card text-left text-card-foreground shadow-2xl sm:mt-10">
          <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 text-sm sm:px-6">
            <span className="flex items-center gap-2 font-semibold"><BookOpen aria-hidden="true" className="size-4 text-brand-blue" /> Career workspace</span>
            <span className="text-[0.65rem] tracking-widest text-landing-muted uppercase">Sample roadmap</span>
          </div>
          <div className="grid md:grid-cols-[12rem_1fr] lg:grid-cols-[14rem_1fr]">
            <div role="group" aria-label="Choose a sample role" className="flex flex-wrap content-start gap-1.5 border-b border-border bg-muted/50 p-3 md:flex-col md:border-e md:border-b-0 md:p-4">
              {paths.map(({ role, icon: Icon }, index) => (
                <button key={role} type="button" aria-pressed={index === selected} aria-controls="sample-path" onClick={() => select(index)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-landing-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground aria-pressed:bg-brand-blue aria-pressed:text-white">
                  <Icon aria-hidden="true" className="size-4 shrink-0" />{role}
                </button>
              ))}
            </div>
            <div id="sample-path" aria-live="polite" className="min-w-0 p-5 sm:p-7">
              <p className="text-xs font-medium text-landing-muted">First focus for a {path.role.toLowerCase()}</p>
              <h3 className="mt-1 text-2xl font-semibold tracking-tight normal-case sm:text-3xl">{path.focus}</h3>
              <p className="mt-2 text-sm text-landing-muted">Starting point: {path.startingPoint}</p>
              <ol className="mt-6 grid gap-5 lg:grid-cols-3">
                {[["Learn", path.lesson], ["Practice", path.practice], ["Show", path.proof]].map(([label, detail], i) => (
                  <li key={label} className="border-t border-border pt-3">
                    <h4 className="flex items-baseline gap-2 text-base font-semibold"><span className="text-xs text-brand-blue">0{i + 1}</span>{label}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-landing-muted">{detail}</p>
                    {i === 0 && <a href={path.url} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-foreground underline underline-offset-4">{path.provider}<ArrowUpRight aria-hidden="true" className="size-3.5" /></a>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

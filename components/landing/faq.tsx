"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const FAQS = [
  {
    q: "What is SkillsSync (SkillSync)?",
    a: "SkillsSync (also known as SkillSync) is an AI-powered skill tracking and career readiness platform. It reads the notes, assignments, lab reports, and capstone projects you already produce at university, extracts your demonstrated technical and soft skills, and benchmarks them against real industry requirements from the U.S. Department of Labor's O*NET database.",
  },
  {
    q: "How Does SkillsSync Know What Skills I Have?",
    a: "You upload the documents you already produce — notes, assignments, projects, a transcript. SkillsSync reads them and extracts the skills, technologies and competencies you've demonstrated, quoting the exact evidence from your own work so nothing is invented.",
  },
  {
    q: "Where Do The 'Required Skills' Come From?",
    a: "From the U.S. Department of Labor's O*NET taxonomy — the same occupational database universities, global employers, and government agencies rely on. You're measured against real labor-market requirements, not an AI's guess about your field.",
  },
  {
    q: "What File Types Can I Upload?",
    a: "Plain text, .doc and .docx work out of the box — no PDF gymnastics required. Drop in coursework, lab reports, project write-ups or a transcript and SkillsSync handles the rest.",
  },
  {
    q: "How Long Does An Analysis Take?",
    a: "Most documents are read and benchmarked in under a minute. You get a ranked skill map showing what you already have, what you're missing for your target career, and what to learn next.",
  },
  {
    q: "Is My Data Private?",
    a: "Your documents are yours. They're encrypted, stored securely, and used only to generate your own skill analysis. You stay in full control of what you upload, keep, or delete.",
  },
  {
    q: "Which Careers Can I Target?",
    a: "Any occupation in the O*NET taxonomy — across 230+ careers including software engineering, data science, biomedical engineering, agricultural science, renewable energy, and beyond. Pick a target role and SkillsSync benchmarks your coursework against its real-world skill requirements.",
  },
]

export function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="relative overflow-hidden py-12 sm:py-20">
      {/* background image — sits behind the card */}
      <Image
        src="/images/faq/faq-bg.jpeg"
        alt="SkillsSync FAQ background"
        fill
        sizes="100vw"
        className="absolute inset-0 object-cover"
      />

      <div className="relative z-10 landing-shell">
        <div className="rounded-[24px] sm:rounded-[32px] bg-card border border-border/60 px-5 sm:px-10 lg:px-14 py-12 sm:py-16">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Left */}
            <div className="lg:max-w-sm text-center lg:text-left">
              <h2 className="font-sans font-bold tracking-[-0.03em] leading-[1.05] text-3xl sm:text-4xl xl:text-5xl">
                SkillsSync <span className="text-[#0190fe]">FAQs</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base text-landing-muted leading-relaxed">
                Everything you need to know about turning your coursework into
                verifiable, career-ready evidence. Still curious? We&rsquo;re happy
                to help.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-5">
                <Link href="/auth/register" className="pill pill-outline !py-3 !px-6 text-sm">
                  More Questions
                </Link>
                <Link
                  href="mailto:hello@skillssync.xyz"
                  className="text-sm font-semibold text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground"
                >
                  Contact Us
                </Link>
              </div>

              <div className="mt-10 relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src="/images/faq/faq.jpeg"
                  alt="SkillsSync FAQ - Questions and answers about AI skill tracking and O*NET career benchmarking"
                  fill
                  sizes="(min-width: 1024px) 384px, 100vw"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Right — accordion */}
            <div>
              {FAQS.map((item, idx) => {
                const isOpen = open === idx
                return (
                  <div key={item.q} className="border-b border-border first:border-t">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-6 py-5 text-left"
                    >
                      <span className="font-sans font-semibold text-base sm:text-lg leading-snug">
                        {item.q}
                      </span>
                      <span className="shrink-0 mt-0.5 text-foreground">
                        {isOpen ? <Minus className="size-5" /> : <Plus className="size-5" />}
                      </span>
                    </button>
                    <div
                      className={cn(
                        "grid transition-all duration-300 ease-out",
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-6 pr-8 text-sm text-landing-muted leading-relaxed">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight } from "lucide-react"

// Illustrative journeys, clearly labelled as examples. Replace with real quotes once users agree to share them.
const TESTIMONIALS = [
  {
    quote:
      "A statistics graduate adds their degree and two class projects. Their gap report shows employers ask most for SQL and Power BI, so they start with SQL, practise on a public sales dataset and build a dashboard to walk an interviewer through.",
    name: "Statistics graduate",
    role: "Aiming for a data analyst role",
  },
  {
    quote:
      "After five years answering customer questions, a customer service lead already writes well and knows the audience. Their roadmap starts with campaign planning, one free course, then a three post plan built around a real customer question.",
    name: "Customer service lead",
    role: "Moving into digital marketing",
  },
  {
    quote:
      "A working developer wants to stay competitive. Each month they see which skills job posts ask for more often, pick one, learn it in small weekly steps with reminders and ship a small project that proves it.",
    name: "Software developer",
    role: "Staying competitive in their job",
  },
]

export function Testimonial() {
  const [i, setI] = useState(0)
  const t = TESTIMONIALS[i]
  const go = (d: number) =>
    setI((p) => (p + d + TESTIMONIALS.length) % TESTIMONIALS.length)

  // Auto-advance every 7s so a full story can be read; the [i] dependency resets the timer after manual nav too.
  useEffect(() => {
    const id = setInterval(() => {
      setI((p) => (p + 1) % TESTIMONIALS.length)
    }, 7000)
    return () => clearInterval(id)
  }, [i])

  return (
    <section id="testimonials" className="scroll-mt-16">
      <div className="landing-shell py-10 sm:py-14">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Testimonials</p>
          <p className="mt-6 mx-auto flex min-h-[260px] max-w-5xl items-center justify-center font-sans text-2xl font-medium not-italic leading-[1.25] tracking-[-0.01em] sm:min-h-[230px] sm:text-3xl xl:min-h-[260px] xl:text-[2.5rem]">
            <span>{t.quote}</span>
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-6 text-center">
          <div>
            <p className="font-sans font-bold text-lg">{t.name}</p>
            <p className="text-sm text-landing-muted">{t.role}. An example, not a real user.</p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <span className="text-sm font-semibold text-landing-muted tabular-nums">
              {String(i + 1).padStart(2, "0")}/{String(TESTIMONIALS.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous example"
              onClick={() => go(-1)}
              className="inline-flex items-center justify-center size-12 rounded-full border border-border text-foreground hover:bg-[#0190fe] hover:text-white transition-colors"
            >
              <ArrowLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next example"
              onClick={() => go(1)}
              className="inline-flex items-center justify-center size-12 rounded-full bg-[#0190fe] text-white hover:bg-[#017fe0] transition-colors"
            >
              <ArrowRight className="size-5" />
            </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

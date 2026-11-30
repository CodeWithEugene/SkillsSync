"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"

const CAREERS = [
  {
    title: "Software Engineering",
    image: "/images/case-studies/software-engineering.jpeg",
  },
  {
    title: "Biomedical Engineering",
    image: "/images/case-studies/biomedical-engineering.jpeg",
  },
  {
    title: "Agricultural Science",
    image: "/images/case-studies/agricultural-science.jpeg",
  },
  {
    title: "Renewable Energy Engineering",
    image: "/images/case-studies/renewable-energy-engineering.jpeg",
  },
] as const

export function CaseStudies() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    if (!section || !track) return

    // Respect users who prefer reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let frame = 0

    const update = () => {
      frame = 0
      const maxScroll = track.scrollWidth - track.clientWidth
      if (maxScroll <= 0) return

      const rect = section.getBoundingClientRect()
      const vh = window.innerHeight
      // Progress 0 as the section's top reaches the viewport bottom,
      // 1 as the section's bottom reaches the viewport top.
      const total = rect.height + vh
      const progress = Math.min(Math.max((vh - rect.top) / total, 0), 1)

      track.scrollLeft = progress * maxScroll
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])

  return (
    <section ref={sectionRef} id="outcomes" className="bg-black text-ink-foreground">
      <div className="landing-shell py-16 sm:py-24">
        <div className="text-center max-w-4xl mx-auto">
          <h2 className="font-sans font-bold tracking-[-0.03em] leading-[1.05] text-3xl sm:text-5xl xl:text-[3.5rem]">
            <span className="text-[#0190fe]">Real Coursework</span>, Turned Into{" "}
            <span className="text-[#0190fe]">Industry Verified Skills</span>.
          </h2>
          <p className="mt-5 sm:mt-6 text-base sm:text-lg text-ink-foreground/70 leading-relaxed max-w-2xl mx-auto">
            See how real degrees map to target careers — with match scores drawn
            from the skills already demonstrated in students&rsquo; coursework.
          </p>
        </div>

        {/* Horizontal row: skill meter + career cards (bleeds to the right) */}
        <div className="mt-10 sm:mt-12 landing-bleed-end">
          <div
            ref={trackRef}
            className="flex gap-5 sm:gap-6 overflow-x-auto pb-2 pr-[var(--landing-gutter)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {/* Skill meter circle */}
            <div className="relative shrink-0 size-[300px] sm:size-[380px] lg:size-[420px] overflow-hidden rounded-full">
              <Image
                src="/images/case-studies/skill-meter.jpeg"
                alt="SkillsSync career readiness meter score benchmarked against industry O*NET standards"
                fill
                sizes="(min-width: 1024px) 420px, (min-width: 640px) 380px, 300px"
                className="object-cover"
              />
            </div>

            {/* Career cards */}
            {CAREERS.map((career) => (
              <article
                key={career.title}
                className="relative shrink-0 overflow-hidden rounded-[30px] w-[280px] sm:w-[360px] lg:w-[420px] h-[300px] sm:h-[380px] lg:h-[420px]"
              >
                <Image
                  src={career.image}
                  alt={`${career.title} career path skill benchmark and readiness on SkillsSync`}
                  fill
                  sizes="(min-width: 1024px) 420px, (min-width: 640px) 360px, 280px"
                  className="object-cover"
                />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

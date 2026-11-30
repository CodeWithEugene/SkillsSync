"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { FAQS } from "./faq-data"

export function Faq() {
  const [open, setOpen] = useState(0)

  return (
    <section id="faq" className="relative overflow-hidden py-12 sm:py-20">

      <div className="relative z-10 landing-shell [--landing-gutter:clamp(1rem,4.5vw,5rem)]">
        <div className="rounded-[24px] sm:rounded-[32px] bg-brand-blue text-white px-5 sm:px-10 lg:px-14 py-12 sm:py-16">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Left */}
            <div className="lg:max-w-sm text-center lg:text-left">
              <h2 className="font-sans font-bold tracking-[-0.03em] leading-[1.05] text-3xl sm:text-4xl xl:text-5xl">
                SkillsSync <span className="text-white/80">FAQs</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base text-white/90 leading-relaxed">
                Everything you need to know about finding the right skills for your
                next role. Still curious? We&rsquo;re happy to help.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-5">
                <Link href="/auth/register" className="pill bg-white text-neutral-950 hover:bg-white/90 !py-3 !px-6 text-sm">
                  More Questions
                </Link>
                <Link
                  href="mailto:hello@skillssync.xyz"
                  className="text-sm font-semibold text-white underline underline-offset-4 decoration-white/50 hover:decoration-white"
                >
                  Contact Us
                </Link>
              </div>

              <div className="mt-10 relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src="/images/faq/faq.jpeg"
                  alt="Glowing stepping stones of skills rising from a graduation cap to a briefcase, with questions turning into a checkmark"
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
                  <div key={item.q} className="border-b border-white/30 first:border-t">
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-6 py-5 text-left"
                    >
                      <span className="font-sans font-semibold text-base sm:text-lg leading-snug">
                        {item.q}
                      </span>
                      <span className="shrink-0 mt-0.5 text-white">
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
                        <p className="pb-6 pr-8 text-sm text-white/90 leading-relaxed">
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

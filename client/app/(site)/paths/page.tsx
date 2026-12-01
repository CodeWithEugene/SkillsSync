import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { BreadcrumbJsonLd, CareerPathsJsonLd } from "@/components/seo/json-ld"
import { PathsBrowser } from "@/components/paths/paths-browser"
import { INDUSTRIES } from "@/components/paths/career-paths"

export const metadata: Metadata = pageMetadata({
  title: "Career Paths in Demand",
  description:
    "Browse career paths in demand right now across technology, data and AI, healthcare, finance, energy, marketing, design, engineering and agriculture, with the top skills each one needs.",
  path: "/paths",
})

export default async function PathsPage({ searchParams }: { searchParams: Promise<{ industry?: string }> }) {
  const { industry } = await searchParams
  const initial = INDUSTRIES.find((i) => i === industry) ?? null

  return (
    <main className="landing-shell min-h-[calc(100svh-4rem)] py-10 sm:py-14">
      <BreadcrumbJsonLd name="Career Paths" path="/paths" />
      <CareerPathsJsonLd />
      <header className="text-center">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Career paths</p>
      <h1 className="mx-auto mt-3 max-w-[20ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
        Careers in Demand Right Now.
      </h1>
      <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">
        Explore roles employers are hiring for across industries. Filter by industry, search by skill, and see what each path asks of you.
      </p>
      </header>
      {/* key resets the filter when the navbar links to another industry */}
      <PathsBrowser key={initial ?? "all"} initialIndustry={initial} />
    </main>
  )
}

import { getCurrentUser } from "@server/lib/supabase-auth"
import { redirect } from "next/navigation"
import { LandingNav } from "@/components/landing/landing-nav"
import { Hero } from "@/components/landing/hero"
import { RoadmapPreview } from "@/components/landing/roadmap-preview"
import { CareerCapabilities } from "@/components/landing/career-capabilities"
import { CareerBenefits } from "@/components/landing/career-benefits"
import { CaseStudies } from "@/components/landing/case-studies"
import { Testimonial } from "@/components/landing/testimonial"
import { Faq } from "@/components/landing/faq"
import { LandingFooter } from "@/components/landing/landing-footer"
import { Reveal } from "@/components/landing/reveal"

export default async function HomePage() {
  const user = await getCurrentUser()
  if (user) {
    redirect("/dashboard")
  }

  const currentYear = new Date().getFullYear()

  return (
    <div className="font-sans min-h-screen flex flex-col bg-background text-foreground">
      <LandingNav />
      <main className="flex-1">
        <Hero />
        <RoadmapPreview />
        <CareerCapabilities />
        <CareerBenefits />
        <Reveal><CaseStudies /></Reveal>
        <Reveal><Testimonial /></Reveal>
        <Reveal><Faq /></Reveal>
      </main>
      <Reveal><LandingFooter year={currentYear} /></Reveal>
    </div>
  )
}

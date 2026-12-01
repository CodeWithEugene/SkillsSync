import { LandingNav } from "@/components/landing/landing-nav"
import { LandingFooter } from "@/components/landing/landing-footer"

// Public pages that share the landing navbar and footer.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      <LandingNav />
      <div className="flex-1 pt-14 sm:pt-16">{children}</div>
      <LandingFooter year={new Date().getFullYear()} />
    </div>
  )
}

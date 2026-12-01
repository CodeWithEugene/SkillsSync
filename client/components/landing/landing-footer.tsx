import Link from "next/link"
import { Poppins } from "next/font/google"
import { ArrowUp } from "lucide-react"
import { SOCIALS } from "@/components/landing/social-links"
import { NewsletterForm } from "@/components/landing/newsletter-form"
import { CONTACT_EMAIL, HOME_SECTIONS, LEGAL_LINKS, REPO_URL, type SiteLink } from "@/components/landing/site-links"

// The logo's typeface, used only for the footer wordmark.
const logoFont = Poppins({ weight: "700", subsets: ["latin"], display: "swap" })

// Every href resolves to a real section, route, mailto or the public repository.
const COLUMNS: Array<{ title: string; links: Array<SiteLink & { external?: boolean }> }> = [
  { title: "Home", links: HOME_SECTIONS },
  {
    title: "Explore",
    links: [
      { label: "About", href: "/about" },
      { label: "Career Paths", href: "/paths" },
      { label: "Contact", href: "/contact" },
      { label: "Get Started", href: "/auth/register" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: `${REPO_URL}#readme`, external: true },
      { label: "Source Code", href: REPO_URL, external: true },
      { label: "Support", href: `mailto:${CONTACT_EMAIL}` },
    ],
  },
  { title: "Legal", links: LEGAL_LINKS },
]

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-black"
const FOCUS = `rounded-sm ${FOCUS_RING}`
// Round icon buttons. Kept apart from FOCUS so rounded-sm cannot override rounded-full.
const ICON_BUTTON = `inline-flex size-10 items-center justify-center rounded-full transition-colors ${FOCUS_RING}`
const LINK_CLASS = `inline-block text-sm text-black/60 transition-colors hover:text-black dark:text-white/60 dark:hover:text-white ${FOCUS}`

export function LandingFooter({ year }: { year: number }) {
  return (
    <footer className="mt-12 overflow-hidden bg-white text-black sm:mt-16 dark:bg-black dark:text-white">
      {/* Wordmark forms the footer's top edge and spans the full screen width */}
      <p
        className={`${logoFont.className} -mt-[0.04em] text-center text-[11.4vw] leading-none tracking-[-0.03em] whitespace-nowrap text-brand-blue select-none`}
      >
        SkillsSync Global
      </p>
      <div className="landing-shell pt-8 pb-8 sm:pt-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 text-center lg:col-span-4 lg:text-left">
            {/* Client island so the footer stays a server component */}
            <NewsletterForm />
          </div>

          <div className="grid grid-cols-2 gap-8 text-center sm:grid-cols-4 sm:gap-6 sm:text-left lg:col-span-8">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="mb-4 font-sans text-sm font-bold">{col.title}</h3>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
                          {l.label}
                          <span className="sr-only normal-case"> (opens in a new tab)</span>
                        </a>
                      ) : (
                        <Link href={l.href} className={LINK_CLASS}>{l.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-black/10 pt-6 text-center text-sm text-black/60 sm:flex-row sm:gap-6 sm:text-left dark:border-white/10 dark:text-white/60">
          <p>© {year} SkillsSync Global. All rights reserved.</p>
          <p>
            A{" "}
            <a href="https://codewitheugene.top/" target="_blank" rel="noopener noreferrer" className={`text-black underline decoration-black/30 underline-offset-4 hover:decoration-black dark:text-white dark:decoration-white/30 dark:hover:decoration-white ${FOCUS}`}>
              CodeWithEugene
            </a>{" "}
            project.
          </p>
          <div className="flex items-center gap-3">
            {SOCIALS.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`SkillsSync on ${label} (opens in a new tab)`}
                title={`SkillsSync on ${label}`}
                className={`${ICON_BUTTON} text-black/60 hover:text-brand-blue dark:text-white/60 dark:hover:text-brand-blue`}
              >
                {icon}
              </a>
            ))}
            <a
              href="#"
              aria-label="Back to top"
              className={`${ICON_BUTTON} border-2 border-brand-blue text-brand-blue hover:bg-brand-blue hover:text-white`}
            >
              <ArrowUp aria-hidden="true" className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

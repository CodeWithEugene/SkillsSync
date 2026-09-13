import Link from "next/link"
import Image from "next/image"
import { Github } from "lucide-react"
import { NewsletterForm } from "@/components/landing/newsletter-form"

const REPO_URL = "https://github.com/CodeWithEugene/SkillsSync"

// Every href below resolves to something real: an existing section on this page,
// an existing route, a mailto, or the public repository. About Us, Blog, Careers,
// Guides, Status and Terms of Use previously pointed at "#" — there is no page or
// official URL for any of them, so they were removed rather than left as dead
// links. Re-add each one only when its destination actually exists.
const COLUMNS: Array<{
  title: string
  links: Array<{ label: string; href: string; external?: boolean }>
}> = [
  {
    title: "Product",
    links: [
      { label: "How It Works", href: "#how-it-works" },
      { label: "Outcomes", href: "#outcomes" },
      { label: "Services", href: "#services" },
      { label: "FAQ", href: "#faq" },
      { label: "Get Started", href: "/auth/register" },
    ],
  },
  {
    title: "Company",
    links: [{ label: "Contact", href: "mailto:hello@skillssync.xyz" }],
  },
  {
    title: "Resources",
    links: [
      { label: "Documentation", href: `${REPO_URL}#readme`, external: true },
      { label: "Source Code", href: REPO_URL, external: true },
      { label: "Support", href: "mailto:hello@skillssync.xyz" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookie Policy", href: "/privacy#cookies" },
      { label: "Email Preferences", href: "/unsubscribe" },
    ],
  },
]

// Only accounts that can actually be verified as belonging to this project. The
// repository is confirmed public; no official SkillSync Twitter/X or LinkedIn
// account exists, so those icons were removed instead of pointing at a platform
// home page.
const SOCIALS = [{ Icon: Github, href: REPO_URL, label: "SkillSync on GitHub" }]

// Shared so keyboard focus is visible on the dark background for every link in
// the columns, not just on hover.
const LINK_CLASS =
  "inline-block text-sm text-white/60 hover:text-white transition-colors rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"

export function LandingFooter({ year }: { year: number }) {
  return (
    <footer className="relative mt-12 sm:mt-16 overflow-hidden bg-black text-white">
      {/* background image */}
      <Image
        src="/images/footer/footer.jpeg"
        alt="SkillsSync footer pattern"
        fill
        sizes="100vw"
        className="absolute inset-0 object-cover"
      />
      {/* scrim — keeps text legible over the glow */}
      <div className="absolute inset-0 bg-black/55" />

      <div className="relative z-10 landing-shell py-14 sm:py-20">
        <div className="grid gap-12 lg:gap-10 lg:grid-cols-12">
          {/* Brand + newsletter */}
          <div className="lg:col-span-4 space-y-6 text-center lg:text-left">
            <Image
              src="/logo.png"
              alt="SkillsSync - AI Skill Tracking"
              width={595}
              height={118}
              className="h-8 w-auto max-w-[180px] object-contain object-center lg:object-left mx-auto lg:mx-0 brightness-0 invert"
            />
            <p className="text-sm text-white/60 max-w-xs mx-auto lg:mx-0 leading-relaxed">
              SkillsSync (SkillSync) turns coursework into verifiable career evidence. Built at JKUAT,
              made for the African graduate.
            </p>

            {/* Newsletter — client island so the footer stays a server component */}
            <NewsletterForm />
          </div>

          {/* Link columns */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-6 text-center sm:text-left">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-sans font-bold mb-4">{col.title}</h3>
                <ul className="space-y-3">
                  {col.links.map((l) =>
                    l.external ? (
                      <li key={l.label}>
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={LINK_CLASS}
                        >
                          {l.label}
                          <span className="sr-only normal-case"> (opens in a new tab)</span>
                        </a>
                      </li>
                    ) : (
                      <li key={l.label}>
                        <Link href={l.href} className={LINK_CLASS}>
                          {l.label}
                        </Link>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-6 text-xs text-white/60 text-center sm:text-left">
          <p className="font-mono tracking-wider">
            © {year} SkillsSync &nbsp;·&nbsp; All Rights Reserved
          </p>

          {/* Socials */}
          <div className="flex items-center gap-3 order-first sm:order-none">
            {SOCIALS.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                className="inline-flex items-center justify-center size-9 rounded-full border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <Icon className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>

          <p>
            A{" "}
            <a
              href="https://codewitheugene.top/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline decoration-white/30 hover:decoration-white underline-offset-4"
            >
              CodeWithEugene
            </a>{" "}
            project.
          </p>
        </div>
      </div>
    </footer>
  )
}

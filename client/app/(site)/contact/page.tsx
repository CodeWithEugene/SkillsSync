import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { BreadcrumbJsonLd } from "@/components/seo/json-ld"
import Image from "next/image"
import { ArrowDown, ArrowUpRight, Github, GraduationCap, LifeBuoy, Mail } from "lucide-react"
import { REPO_URL } from "@/components/landing/site-links"
import { SOCIALS } from "@/components/landing/social-links"
import { ContactForm } from "@/components/contact/contact-form"
import { CONTACT_TOPICS } from "@server/lib/contact"
import Link from "next/link"

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Talk to the SkillsSync team. Ask a question, get account support, bring SkillsSync to your university or contribute on GitHub. A real person reads every message.",
  path: "/contact",
})

// These cards jump down to the form with the matching topic picked.
const toForm = (topic: (typeof CONTACT_TOPICS)[number]) => `?topic=${encodeURIComponent(topic)}#send-message`

const CARD_BUTTON = "pill mt-auto w-full border border-transparent bg-white py-2.5 text-sm leading-5 font-bold text-brand-blue hover:bg-white/90"

const CHANNELS = [
  { icon: Mail, title: "General Questions", detail: "Ask about SkillsSync, how it works or what is coming next.", label: "Ask a Question", href: toForm("General question") },
  { icon: LifeBuoy, title: "Account Support", detail: "Trouble signing in, building your profile or reading your roadmap.", label: "Get Support", href: toForm("Account support") },
  { icon: GraduationCap, title: "Universities and Partners", detail: "Bring SkillsSync to your students, faculty or hiring programme.", label: "Start a Conversation", href: toForm("Universities and partners") },
  { icon: Github, title: "Open Source", detail: "SkillsSync is open source. Report a bug, suggest a feature or contribute code on GitHub.", label: "Contribute on GitHub", href: REPO_URL, external: true },
]

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams
  const defaultTopic = CONTACT_TOPICS.find((t) => t === topic) ?? ""
  return (
    <main className="landing-shell flex min-h-[calc(100svh-4rem)] flex-col py-10 sm:py-14">
      <BreadcrumbJsonLd name="Contact" path="/contact" />
      <header className="text-center">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Contact</p>
      <h1 className="mx-auto mt-3 max-w-[20ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
        Talk to Us. We Listen.
      </h1>
      <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">
        When you write to us, a real human will read your message and respond to you.
      </p>
      <ul aria-label="SkillsSync on social media" className="mt-5 flex justify-center gap-3">
        {SOCIALS.filter((s) => s.label !== "GitHub").map(({ label, href, icon }) => (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`SkillsSync on ${label} (opens in a new tab)`}
              title={`SkillsSync on ${label}`}
              className="inline-flex size-11 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-brand-blue hover:bg-brand-blue hover:text-white focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:outline-none"
            >
              {icon}
            </a>
          </li>
        ))}
      </ul>
      </header>

      <ul className="scroll-soft mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4 xl:gap-4">
        {CHANNELS.map(({ icon: Icon, title, detail, label, href, external }) => (
          <li key={title} className="flex flex-col gap-3 rounded-xl bg-brand-blue p-5 text-white sm:p-6">
            <Icon aria-hidden="true" className="size-6" />
            <h2 className="mt-4 text-2xl leading-tight font-bold tracking-tight normal-case">{title}</h2>
            <p className="text-sm leading-snug text-white/85">{detail}</p>
            {external ? (
              <a href={href} target="_blank" rel="noopener noreferrer" className={CARD_BUTTON}>
                {label} <ArrowUpRight aria-hidden="true" className="size-4" />
                <span className="sr-only normal-case"> (opens in a new tab)</span>
              </a>
            ) : (
              <Link href={href} className={CARD_BUTTON}>
                {label} <ArrowDown aria-hidden="true" className="size-4" />
              </Link>
            )}
          </li>
        ))}
      </ul>

      <section id="send-message" aria-labelledby="contact-form-heading" className="relative mt-8 scroll-mt-24 grid gap-6 rounded-xl border border-border p-5 sm:mt-10 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <div>
          <h2 id="contact-form-heading" className="text-3xl leading-tight font-bold tracking-tight normal-case">Send Us a Message</h2>
          <p className="mt-3 max-w-[45ch] text-base leading-relaxed text-landing-muted">
            Prefer to write here? Fill in the form and it lands in the same inbox. Please do not include passwords or payment details.
          </p>
          {/* Decorative, so hidden on small screens where it would push the form down */}
          <Image
            src="/images/contact/contact-support.webp"
            alt=""
            width={1024}
            height={1024}
            sizes="(min-width: 1024px) 28rem, 0px"
            className="mx-auto mt-6 hidden w-full max-w-md lg:block"
          />
        </div>
        <ContactForm key={defaultTopic} defaultTopic={defaultTopic} />
      </section>

    </main>
  )
}

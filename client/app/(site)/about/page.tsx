import type { Metadata } from "next"
import { pageMetadata } from "@/lib/seo"
import { BriefcaseBusiness, GraduationCap, Repeat2 } from "lucide-react"
import { ABOUT_SECTIONS } from "@/components/landing/site-links"
import { BreadcrumbJsonLd } from "@/components/seo/json-ld"

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "How SkillsSync came about, what it does and who it is for. Tell us the role you want and what you know, and see which skills employers want and which one to learn first.",
  path: "/about",
})

// Copy follows docs/product-direction.md. Keep claims to what the product does or is built to do.
const [STORY, WHAT, WHO] = ABOUT_SECTIONS.map((s) => s.href.split("#")[1])

const STEPS = [
  { title: "You tell us where you are going.", detail: "Pick the role you want and tell us what you already know. Your degree, courses, certificates, work experience or CV all count." },
  { title: "We show you the gap.", detail: "We compare your skills with the technical and people skills employers ask for in that role, then show what you have, what is missing and how much each one matters." },
  { title: "You get a roadmap.", detail: "Missing skills come in the order that pays off fastest. Each one has a place to learn it, free options first, a practical task to try it and a work sample you can show in an interview." },
  { title: "We walk the journey with you.", detail: "Progress tracking and reminders keep you moving, from your first role to the next level of your career." },
]

const AUDIENCE = [
  { icon: GraduationCap, title: "Students and Graduates", detail: "Choosing a first internship or job and wondering which skills will actually get you hired." },
  { icon: BriefcaseBusiness, title: "Working Professionals", detail: "Staying competitive in the job you have as the skills employers want keep changing." },
  { icon: Repeat2, title: "Career Changers", detail: "Moving into a new job or industry and needing to know what to learn first, and what you can already bring." },
]

const EYEBROW = "text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase"
const H2 = "mt-3 text-3xl leading-tight font-bold tracking-tight normal-case sm:text-4xl"
const BODY = "max-w-[75ch] text-pretty text-base leading-relaxed text-landing-muted sm:text-lg"
const SECTION = "grid scroll-mt-24 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16"

export default function AboutPage() {
  return (
    <main className="landing-shell flex min-h-[calc(100svh-4rem)] flex-col py-10 sm:py-14">
      <BreadcrumbJsonLd name="About" path="/about" />
      <header className="text-center">
        <p className={EYEBROW}>About</p>
        <h1 className="mx-auto mt-3 max-w-[22ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
          Know Which Skills Get You Hired.
        </h1>
        <p className="mx-auto mt-4 max-w-[65ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">
          Tell us the role you want and what you already know. We show you what employers are asking for, which skill to work
          on first, where to learn it and a practical way to show you can do it. SkillsSync started at JKUAT in Kenya.
        </p>
      </header>

      <div className="scroll-soft mt-10 space-y-16 border-t border-border pt-10 sm:mt-14 sm:pt-14">
        <section id={STORY} aria-labelledby="story-heading" className={SECTION}>
          <div>
            <p className={EYEBROW}>From the founder</p>
            <h2 id="story-heading" className={H2}>How SkillsSync Came About</h2>
          </div>
          <div className="space-y-5">
            <p className={BODY}>
              When I was at university, I watched my friends struggle to get internships. The internships were there. The
              problem was that even at internship level, employers were looking for specific skills. At job level it was the
              same thing. Specific skills, every time.
            </p>
            <p className={BODY}>
              The places to learn those skills were there too. YouTube, bootcamps, online courses and more. But one question
              kept coming up. How do you know which skills you actually need?
            </p>
            <p className="max-w-[75ch] text-pretty text-xl leading-snug font-semibold text-foreground sm:text-2xl">
              That is where SkillsSync comes in. Tell us the role you want and what you already know, and we show you which
              skills employers are asking for, which one to work on first, where to learn it and how to prove you can do it.
            </p>
          </div>
        </section>

        <section id={WHAT} aria-labelledby="what-heading" className={SECTION}>
          <div>
            <p className={EYEBROW}>What we do</p>
            <h2 id="what-heading" className={H2}>From Where You Are to the Role You Want</h2>
          </div>
          <ol className="space-y-6">
            {STEPS.map(({ title, detail }, i) => (
              <li key={title} className="flex gap-4">
                <span aria-hidden="true" className="mt-0.5 text-lg font-bold text-brand-blue sm:text-xl">{i + 1}.</span>
                <p className={BODY}>
                  <span className="font-semibold text-foreground">{title}</span> {detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section id={WHO} aria-labelledby="who-heading" className={SECTION}>
          <div>
            <p className={EYEBROW}>Who it is for</p>
            <h2 id="who-heading" className={H2}>Anyone Ready for Their Next Step</h2>
            <p className={`mt-4 ${BODY}`}>Learning platforms already exist. What is missing is a guide that tells you which skills matter for which jobs, and what to do next.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-3 xl:gap-4">
            {AUDIENCE.map(({ icon: Icon, title, detail }) => (
              <li key={title} className="flex flex-col gap-3 rounded-xl bg-brand-blue p-5 text-white sm:p-6">
                <Icon aria-hidden="true" className="size-6" />
                <h3 className="mt-4 text-2xl leading-tight font-bold tracking-tight normal-case">{title}</h3>
                <p className="text-sm leading-snug text-white/85">{detail}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}

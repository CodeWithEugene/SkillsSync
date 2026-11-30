import Link from "next/link"
import { ArrowUpRight, BookOpen, BriefcaseBusiness, CalendarDays, Compass, FileCheck2, ListChecks, MessagesSquare, PencilRuler, Route } from "lucide-react"

const benefits = [
  { icon: Compass, title: "See past the job title", detail: "Look at the decisions and tasks behind a role before you commit time to learning for it." },
  { icon: BriefcaseBusiness, title: "Start with experience you have", detail: "A project, a class or a responsibility at work can be your starting point. Give yourself credit for what you can already do." },
  { icon: ListChecks, title: "Tell essentials from extras", detail: "Read a posting with a purpose. A required skill deserves a different place in your plan than a tool listed as a bonus." },
  { icon: Route, title: "Give your next week a focus", detail: "Choose one gap you can close. Knowing what can wait makes it easier to finish what you start." },
  { icon: BookOpen, title: "Go straight to a useful lesson", detail: "Follow a resource that teaches the task in front of you, instead of starting every subject with another introductory course." },
  { icon: PencilRuler, title: "Try the work for yourself", detail: "Build a form, draft a campaign or compare suppliers. A small, realistic task shows what a lesson alone cannot." },
  { icon: MessagesSquare, title: "Practice explaining your choices", detail: "Write down why you picked one approach over another. That gives you a specific story to tell a manager or interviewer." },
  { icon: CalendarDays, title: "Pick up where you left off", detail: "Keep your target role and course progress together. When you return, you can choose your next task without starting over." },
  { icon: FileCheck2, title: "Bring an example to the interview", detail: "Instead of saying you know a skill, bring something you made and walk the interviewer through your thinking." },
]

export function CareerBenefits() {
  return (
    <section id="career-benefits" aria-labelledby="benefits-heading" className="flex min-h-[calc(100svh-4rem)] w-full scroll-mt-16 flex-col border-b border-border px-[clamp(0.75rem,1.8vw,2.25rem)] py-[clamp(1rem,2svh,2rem)] sm:min-h-[calc(100svh-4.75rem)] sm:scroll-mt-[76px]">
      <p className="font-mono text-xs font-semibold tracking-[0.16em] text-action-blue uppercase dark:text-brand-blue">The benefits</p>
      <div className="mt-3 grid items-start gap-4 lg:grid-cols-2 lg:gap-12">
        <h2 id="benefits-heading" className="max-w-[23ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">Make Every Hour You Spend Learning Count.</h2>
        <div className="flex max-w-[65ch] flex-col">
          <p className="text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">Courses are easy to find. Choosing the right one is harder. Start with the work you want to do, build on what you know, and give your next study session a clear purpose.</p>
          <Link href="/auth/register" className="pill pill-ink mt-3 self-end px-5 py-2.5 text-sm leading-5 font-bold">Find My Next Skill <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
        </div>
      </div>

      <ol className="mt-[clamp(1rem,2.5svh,2rem)] grid flex-1 gap-px bg-border md:grid-cols-3">
        {benefits.map(({ icon: Icon, title, detail }, index) => (
          <li key={title} className="bg-background">
            <article className="grid h-full content-center items-center gap-2 px-3 py-3 sm:px-4 xl:px-6 [@media(min-width:64rem)_and_(max-height:52rem)]:grid-cols-[auto_1fr]">
              <Icon aria-hidden="true" strokeWidth={2.5} className="size-7 text-action-blue dark:text-brand-blue" />
              <h3 className="text-[clamp(1.125rem,1.4vw,1.5rem)] leading-tight font-semibold tracking-tight normal-case"><span className="mr-2 font-mono text-sm text-landing-muted">{String(index + 1).padStart(2, "0")}</span>{title}</h3>
              <p className="col-span-full max-w-[55ch] text-sm leading-relaxed text-landing-muted lg:text-[clamp(0.9375rem,1vw,1.125rem)] lg:leading-[1.4]">{detail}</p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}

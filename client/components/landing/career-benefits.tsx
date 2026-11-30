import Link from "next/link"
import { ArrowUpRight, BriefcaseBusiness, Compass, FileCheck2, Footprints, PencilRuler } from "lucide-react"

const tips = [
  {
    icon: Compass, tag: "Explore", lead: "Before you commit,", title: "Read the Role",
    detail: "Look past the title to the real tasks, and sort what a posting requires from what is a bonus.", action: "Pick My Target Role",
  },
  {
    icon: BriefcaseBusiness, tag: "Start", lead: "You’re not starting from zero,", title: "Start With You",
    detail: "A project, a class or a duty at work counts. Pick one gap you can close next week.", action: "Map What I Know",
  },
  {
    icon: PencilRuler, tag: "Practice", lead: "Skip the endless intro course,", title: "Learn by Doing",
    detail: "Go straight to a lesson for the task in front of you, then try it on a small, real task.", action: "Find My First Lesson",
  },
  {
    icon: FileCheck2, tag: "Prove", lead: "Walk into the interview ready,", title: "Show Your Work",
    detail: "Explain your choices, keep your progress in one place and bring something you made.", action: "Start My Work Sample",
  },
]

export function CareerBenefits() {
  return (
    <section id="career-benefits" aria-labelledby="benefits-heading" className="flex w-full scroll-mt-14 flex-col border-b border-border px-[clamp(0.75rem,1.8vw,2.25rem)] py-[clamp(1rem,2svh,2rem)] sm:scroll-mt-16">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase dark:text-brand-blue">The benefits</p>
      <div className="mt-3 grid items-start gap-4 lg:grid-cols-2 lg:gap-12">
        <h2 id="benefits-heading" className="max-w-[23ch] text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">Make Every Hour You Spend Learning Count.</h2>
        <div className="flex max-w-[65ch] flex-col">
          <p className="text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">Courses are easy to find. Choosing the right one is harder. Start with the work you want to do, build on what you know, and give your next study session a clear purpose.</p>
          <Link href="/auth/register" className="pill pill-ink mt-3 self-end px-5 py-2.5 text-sm leading-5 font-bold">Find My Next Skill <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
        </div>
      </div>

      <ol className="relative isolate mt-[clamp(1rem,2.5svh,2rem)] grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:gap-4">
        <span aria-hidden="true" className="pointer-events-none absolute top-0 left-[8%] -z-10 size-[min(24rem,80vw)] rounded-full bg-brand-blue/20 blur-3xl" />
        <span aria-hidden="true" className="pointer-events-none absolute right-[6%] bottom-0 -z-10 size-[min(20rem,80vw)] rounded-full bg-brand-blue/15 blur-3xl" />
        {tips.map(({ icon: Icon, tag, lead, title, detail, action }, index) => (
          <li key={title} className="relative flex flex-col gap-3 rounded-xl border border-brand-blue/15 bg-brand-blue/[0.05] p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] backdrop-blur-2xl sm:p-6">
            <span className="inline-flex items-center gap-2 self-start text-sm font-medium">
              <Icon aria-hidden="true" className="size-4" />{tag}
            </span>
            <h3 className="mt-6 normal-case">
              <span className="block text-base font-semibold text-landing-muted">{lead}</span>
              <span className="mt-1 block text-[clamp(1.75rem,2.1vw,2.25rem)] leading-none font-bold tracking-tight">{title}</span>
            </h3>
            <p className="text-sm leading-snug text-landing-muted">{detail}</p>
            <div className="mt-auto flex items-center justify-between pt-2 text-xs text-landing-muted">
              <span className="flex items-center gap-1.5"><Footprints aria-hidden="true" className="size-4" />Step {index + 1} of {tips.length}</span>
              <span aria-hidden="true" className="flex gap-1">
                {tips.map((_, dot) => <span key={dot} className={`size-2 rounded-full ${dot <= index ? "bg-foreground" : "border border-foreground/50"}`} />)}
              </span>
            </div>
            <Link href="/auth/register" className="pill pill-ink w-full py-2.5 text-sm leading-5 font-bold">
              {action} <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

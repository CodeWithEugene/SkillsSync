import Link from "next/link"
import { BriefcaseBusiness, ListChecks, Route } from "lucide-react"
import styles from "./hero.module.css"

const steps = [
  { icon: BriefcaseBusiness, title: "Tell Us the Role You Want", detail: "Choose the role you’re aiming for. Tell us what you’ve studied, tried or learned on the job so we know where to start." },
  { icon: ListChecks, title: "We Tell You the Skills You Need", detail: "We compare what you know with what employers ask for, then show you which skill to learn first and where to learn it." },
  { icon: Route, title: "Together, We Walk the Journey", detail: "We guide you from a lesson to a real task. Track your progress and build a work sample to share in an interview." },
]

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className={`${styles.hero} relative isolate bg-background text-center text-foreground`}
    >
      <div className={`${styles.lead} relative isolate w-full`}>
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-4 -z-10 mx-auto h-32 max-w-lg bg-radial-[ellipse_at_center] from-brand-blue/[0.05] to-transparent to-75% sm:h-52 dark:from-brand-blue/10" />

        <h1 id="hero-title" className={`${styles.title} text-balance leading-[1.03] font-bold tracking-[-0.055em] normal-case`}>
          Find the Right Skills <span>for Your <span className="text-brand-blue">Next Role.</span></span>
        </h1>
        <p className={`${styles.intro} mx-auto text-balance text-landing-muted`}>
          Tell us the role you want and what you already know. See what employers ask for,{" "}
          <span className="md:block">which skill to learn first, where to learn it and how to show you can do it.</span>
        </p>
        <div className={`${styles.actions} flex flex-wrap justify-center gap-2 sm:gap-3`}>
          <Link href="/auth/register" className="pill pill-ink px-4 py-2.5 text-sm leading-5 font-bold sm:px-5">Find My Next Skill</Link>
          <a href="#roadmap-preview" className="pill pill-outline px-4 py-2.5 text-sm leading-5 font-bold sm:px-5">Preview Roadmap</a>
        </div>
      </div>
      <ul aria-label="How SkillsSync guides your next move" className={`${styles.cards} grid w-full list-none gap-2 text-left sm:grid-cols-3 sm:gap-4`}>
        {steps.map(({ icon: Icon, title, detail }) => (
          <li key={title} className={`${styles.card} rounded-2xl bg-action-blue text-white`}>
            <h2 className="leading-tight font-semibold tracking-tight normal-case">{title}</h2>
            <Icon aria-hidden="true" className={styles.cardIcon} strokeWidth={2.75} />
            <p>{detail}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

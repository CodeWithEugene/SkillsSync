import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { HeroWave } from "./hero-wave"
import styles from "./hero.module.css"

const steps = [
  { title: "Tell Us the Role You Want", detail: "Choose the role you’re aiming for. Tell us what you’ve studied, tried or learned on the job so we know where to start." },
  { title: "We Tell You the Skills You Need", detail: "We compare what you know with what employers ask for, then show you which skill to learn first and where to learn it." },
  { title: "Together, We Walk the Journey", detail: "We guide you from a lesson to a real task. Track your progress and build a work sample to share in an interview." },
]

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className={`${styles.hero} flex bg-background`}>
      <div className={`${styles.panel} relative isolate flex w-full flex-col items-center overflow-hidden rounded-[clamp(1rem,2vw,2rem)] text-center text-white`}>
        <HeroWave className={styles.wave} />
        <div className={`${styles.lead} flex flex-col items-center justify-center`}>
          <h1 id="hero-title" className={`${styles.title} text-balance leading-[1.05] font-semibold tracking-[-0.04em] normal-case`}>
            Find the Right Skills <span>for Your Next Role.</span>
          </h1>
          <p className={`${styles.intro} mx-auto text-balance text-white/75`}>
            Tell us the role you want and what you already know. See what employers ask for,{" "}
            <span className="md:block">which skill to learn first, where to learn it and how to show you can do it.</span>
          </p>

          <div className={`${styles.actions} flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1.5 backdrop-blur-md`}>
            <a href="#roadmap-preview" className="rounded-full px-3 py-2 text-sm whitespace-nowrap sm:px-4 font-medium text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Preview Roadmap</a>
            <Link href="/auth/register" className="pill pill-ink px-4 py-2.5 text-sm leading-5 font-bold sm:px-5">Find My Next Skill <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
          </div>
        </div>

        <ol aria-label="How SkillsSync guides your next move" className={`${styles.steps} grid w-full list-none text-left sm:grid-cols-3`}>
          {steps.map(({ title, detail }, index) => (
            <li key={title} className="flex gap-3">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-sm font-semibold">{index + 1}</span>
              <div>
                <h2 className="text-base leading-tight font-semibold tracking-tight normal-case sm:text-lg">{title}</h2>
                <p className="mt-1 text-sm leading-snug text-white/65">{detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

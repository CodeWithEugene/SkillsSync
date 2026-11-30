"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

const capabilities = [
  ["Explore Careers", "Look at the work behind a title. A content marketer plans campaigns, while a copywriter writes the words that go into them."],
  ["Read Job Requirements", "Use a vacancy as your brief. Separate the tasks you would do every week from the tools the employer mentions in passing."],
  ["Match Your Skills", "If you already compare supplier quotes at work, you have a concrete example to bring to a procurement role."],
  ["Find Skill Gaps", "A role asks for dashboards and you already prepare reports. Check whether building the dashboard or explaining the numbers is your next gap."],
  ["Choose a Learning Goal", "Replace “get better at communication” with a task you can finish, such as presenting a recommendation in five minutes."],
  ["Plan Your Next Move", "Pick a target role and one thing you want to be able to do before you apply. Work backward from that task."],
  ["Find a Lesson", "Go straight to the part you need. If you can build an HTML page, start with labels and error messages instead of repeating the basics."],
  ["Practice a Skill", "Try the work on a small scale. Compare three sample quotations and explain which supplier you would choose."],
  ["Track Your Courses", "Keep planned, ongoing and completed courses together so you can see what to return to next."],
  ["Build a Work Sample", "Turn a lesson into something another person can inspect, such as a working form, a campaign brief or a supplier comparison."],
  ["Review Your Progress", "Return to an early example of your work. Identify what you can now do independently and where you still need practice."],
  ["Compare a Vacancy", "Bring a specific posting and compare its requirements with the skills you can already demonstrate."],
  ["Change Careers", "Start with a task both roles have in common. Handling customer questions in retail can give you a starting point for writing useful product content."],
  ["Prepare for an Interview", "Pick a work sample and practice explaining the problem, the choice you made and what you would do differently."],
  ["Find Transferable Skills", "Look beyond job titles. Planning shifts and coordinating a project both require you to manage time, people and competing priorities."],
] as const

const initialCount = 12

export function CareerCapabilities() {
  const [expanded, setExpanded] = useState(false)
  const [selected, setSelected] = useState<number | null>(null)

  return (
    <section id="career-capabilities" aria-labelledby="capabilities-heading" className="landing-shell scroll-mt-20 py-12 text-center sm:py-20">
      <p className="font-mono text-xs font-semibold tracking-[0.16em] text-action-blue uppercase dark:text-brand-blue">Our capabilities</p>
      <h2 id="capabilities-heading" className="mt-4 text-balance text-4xl leading-[1.04] font-bold tracking-[-0.045em] normal-case sm:text-5xl lg:text-6xl">What Do You Want to Work On?</h2>
      <div id="capability-options" role="group" aria-labelledby="capabilities-heading" className="mx-auto mt-7 grid max-w-6xl grid-cols-2 gap-2 sm:mt-10 sm:flex sm:flex-wrap sm:justify-center sm:gap-2.5">
        {capabilities.slice(0, expanded ? capabilities.length : initialCount).map(([label], index) => (
          <button
            key={label}
            type="button"
            aria-expanded={selected === index}
            aria-controls="capability-example"
            onClick={() => setSelected(selected === index ? null : index)}
            className="pill pill-ink min-h-11 min-w-0 px-2 py-2.5 text-sm leading-5 whitespace-normal aria-expanded:underline aria-expanded:underline-offset-4 sm:px-4"
          >
            {label}
          </button>
        ))}
      </div>
      <p id="capability-example" aria-live="polite" aria-atomic="true" className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-landing-muted empty:mt-0">
        {selected !== null && capabilities[selected][1]}
      </p>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="capability-options"
        onClick={() => {
          setExpanded(!expanded)
          if (selected !== null && selected >= initialCount) setSelected(null)
        }}
        className="pill mt-5 px-4 py-3 text-sm text-foreground hover:underline sm:mt-7"
      >
        {expanded ? <Minus aria-hidden="true" className="size-4 text-action-blue dark:text-brand-blue" /> : <Plus aria-hidden="true" className="size-4 text-action-blue dark:text-brand-blue" />}
        {expanded ? "Show Fewer Capabilities" : "Show More Capabilities"}
      </button>
    </section>
  )
}

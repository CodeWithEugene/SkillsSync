import { LegalToc } from "@/components/legal/legal-toc"
import { BreadcrumbJsonLd } from "@/components/seo/json-ld"

export type LegalSection = { id: string; title: string; body: React.ReactNode }

// Shared shell for the legal pages. Full width text with a sticky contents list on the left.
export function LegalPage({
  path,
  title,
  updated,
  intro,
  sections,
}: {
  path: string
  title: string
  updated: string
  intro: React.ReactNode
  sections: LegalSection[]
}) {
  return (
    <main className="landing-shell py-10 sm:py-14">
      <BreadcrumbJsonLd name={title} path={path} />
      <header className="text-center">
      <p className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Legal</p>
      <h1 className="mt-3 text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">{title}</h1>
      <p className="mt-3 text-sm text-landing-muted">Last updated {updated}</p>
      <div className="mx-auto mt-4 max-w-[70ch] text-pretty text-base leading-relaxed text-landing-muted 2xl:text-lg">{intro}</div>
      </header>

      <div className="mt-8 grid gap-8 border-t border-border pt-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[18rem_minmax(0,1fr)] xl:gap-16">
        <aside>
          <LegalToc items={sections.map(({ id, title }) => ({ id, title }))} current={path} />
        </aside>
        <div className="legal-prose space-y-12">
          {sections.map(({ id, title, body }, i) => (
            <section key={id} id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-24">
              <h2 id={`${id}-heading`} className="text-2xl leading-tight font-bold tracking-tight normal-case sm:text-3xl">
                <span className="text-brand-blue">{i + 1}.</span> {title}
              </h2>
              <div className="mt-4 space-y-4">{body}</div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}

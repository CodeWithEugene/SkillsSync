"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { LEGAL_LINKS } from "@/components/landing/site-links"

type Item = { id: string; title: string }

export function LegalToc({ items, current }: { items: Item[]; current: string }) {
  const [active, setActive] = useState(items[0]?.id)

  // Highlight the section nearest the top of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setActive(hit.target.id)
      },
      { rootMargin: "-80px 0px -65% 0px" },
    )
    items.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [items])

  const list = (
    <ol className="space-y-0.5 border-l border-border">
      {items.map(({ id, title }, i) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={active === id ? "location" : undefined}
            className={cn(
              "-ml-px block border-l-2 py-1.5 pl-4 text-sm leading-snug transition-colors",
              active === id ? "border-brand-blue font-semibold text-foreground" : "border-transparent text-landing-muted hover:text-foreground",
            )}
          >
            {i + 1}. {title}
          </a>
        </li>
      ))}
    </ol>
  )

  return (
    <>
      {/* Phone and tablet. Collapsible list above the text */}
      <details className="rounded-xl border border-border p-4 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold">On this page</summary>
        <nav aria-label="On this page" className="mt-3">{list}</nav>
      </details>

      {/* Desktop. Sticky sidebar */}
      <div className="sticky top-24 hidden max-h-[calc(100svh-7rem)] overflow-y-auto pr-2 lg:block">
        <p className="mb-3 text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">On this page</p>
        <nav aria-label="On this page">{list}</nav>
        <p className="mt-8 mb-3 text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">Legal</p>
        <ul className="space-y-1.5">
          {LEGAL_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={l.href === current ? "page" : undefined}
                className="text-sm text-landing-muted hover:text-foreground aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}

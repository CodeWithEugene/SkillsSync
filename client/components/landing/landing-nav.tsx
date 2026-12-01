"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowUpRight, ChevronDown, Github, Menu, X } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"
import { ABOUT_SECTIONS, HOME_SECTIONS, LEGAL_LINKS, REPO_URL } from "@/components/landing/site-links"
import { INDUSTRIES } from "@/components/paths/career-paths"

type NavChild = { label: string; href: string; desc?: string }
type NavItem = { label: string; href?: string; children?: NavChild[] }

const NAV: NavItem[] = [
  { label: "Home", href: "/", children: HOME_SECTIONS },
  { label: "About", href: "/about", children: ABOUT_SECTIONS },
  {
    label: "Paths",
    href: "/paths",
    children: [
      { label: "All Career Paths", href: "/paths", desc: "Roles in demand right now" },
      ...INDUSTRIES.map((industry) => ({ label: industry, href: `/paths?industry=${encodeURIComponent(industry)}` })),
    ],
  },
  { label: "Legal", href: "/privacy", children: LEGAL_LINKS },
  { label: "Contact", href: "/contact" },
]

function Dropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("mousedown", onClick)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("mousedown", onClick)
    }
  }, [])

  const enter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120)
  }

  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      {/* The label goes to the section's main page, the chevron opens the menu */}
      <div className="flex items-center gap-1 text-sm font-semibold text-foreground/90">
        <Link href={item.href ?? "#"} onClick={() => setOpen(false)} className="transition-colors hover:text-foreground">
          {item.label}
        </Link>
        <button
          type="button"
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Show ${item.label} menu`}
          onClick={() => setOpen((v) => !v)}
          className="-m-1 rounded-full p-1 transition-colors hover:text-foreground"
        >
          <ChevronDown aria-hidden="true" className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
      </div>

      <div
        role="menu"
        className={cn(
          "absolute left-1/2 -translate-x-1/2 top-full pt-3 w-64 transition-all duration-150 origin-top",
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-1 pointer-events-none",
        )}
      >
        <div className="rounded-2xl border border-border bg-card text-card-foreground shadow-xl p-2">
          {item.children?.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-2.5 hover:bg-muted transition-colors"
            >
              <span className="block text-sm font-semibold text-foreground">{c.label}</span>
              {c.desc && (
                <span className="block text-xs text-landing-muted mt-0.5 normal-case">{c.desc}</span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function LandingNav() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 -mb-14 rounded-b-[clamp(1rem,2vw,2rem)] bg-background text-foreground sm:-mb-16">
      <nav className="flex h-14 w-full items-center justify-between gap-6 px-[clamp(0.75rem,1.8vw,2.25rem)] sm:h-16">
        {/* Left: logo + nav */}
        <div className="flex items-center gap-10 xl:gap-14 min-w-0">
          <Link href="/" className="flex items-center shrink-0" title="SkillsSync — Home">
            <Image
              src="/logo.png"
              alt="SkillsSync (SkillSync) — AI Skill Tracking"
              width={595}
              height={118}
              priority
              className="h-7 sm:h-8 w-auto max-w-[150px] sm:max-w-[180px] object-contain object-left"
            />
          </Link>

          <div className="hidden lg:flex items-center gap-7 xl:gap-9">
            {NAV.map((item) =>
              item.children ? (
                <Dropdown key={item.label} item={item} />
              ) : (
                <Link
                  key={item.label}
                  href={item.href ?? "#"}
                  className="text-sm font-semibold text-foreground/90 hover:text-foreground transition-colors"
                >
                  {item.label}
                </Link>
              ),
            )}
          </div>
        </div>

        {/* Right: CTAs */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="SkillsSync on GitHub (opens in a new tab)"
            title="SkillsSync on GitHub"
            className="inline-flex size-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:outline-none"
          >
            <Github aria-hidden="true" className="size-4" />
          </a>
          <ThemeToggle />
          <Link
            href="/auth/register"
            className="pill pill-ink hidden px-5 py-2.5 text-sm leading-5 font-bold sm:inline-flex"
          >
            Get Started
          </Link>
          <Link
            href="/auth/login"
            className="pill pill-ink hidden gap-1.5 px-5 py-2.5 text-sm leading-5 font-bold sm:inline-flex"
          >
            Login
            <ArrowUpRight className="size-5" />
          </Link>
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center size-10 rounded-full border border-foreground/40 text-foreground"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu — slides in from the left */}
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden
        className={cn(
          "lg:hidden fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none",
        )}
      />

      {/* Drawer */}
      <div
        className={cn(
          "lg:hidden fixed inset-y-0 left-0 z-[70] w-[82%] max-w-xs bg-background text-foreground shadow-2xl flex flex-col transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-4 h-16 border-b border-border/60">
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center shrink-0">
            <Image
              src="/logo.png"
              alt="SkillSync"
              width={595}
              height={118}
              className="h-7 w-auto max-w-[150px] object-contain object-left"
            />
          </Link>
          <button
            type="button"
            aria-label="Close Menu"
            onClick={() => setOpen(false)}
            className="inline-flex items-center justify-center size-10 rounded-full border border-border text-foreground"
          >
            <X className="size-5" />
          </button>
        </div>

        <ul className="px-4 py-4 flex flex-col gap-1 overflow-y-auto">
          {NAV.map((item) =>
            item.children ? (
              <li key={item.label} className="pt-3 first:pt-0">
                <Link href={item.href ?? "#"} onClick={() => setOpen(false)} className="text-xs font-semibold tracking-[0.16em] text-brand-blue uppercase">{item.label}</Link>
                <ul>
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} onClick={() => setOpen(false)} className="block py-2 text-sm font-semibold text-foreground">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li key={item.label} className="pt-3">
                <Link href={item.href ?? "#"} onClick={() => setOpen(false)} className="block py-2 text-sm font-semibold text-foreground">
                  {item.label}
                </Link>
              </li>
            ),
          )}
          <li className="pt-2 flex flex-col gap-3">
            <Link
              href="/auth/register"
              onClick={() => setOpen(false)}
              className="pill pill-ink px-5 py-3 text-sm font-bold"
            >
              Get Started
            </Link>
            <Link
              href="/auth/login"
              onClick={() => setOpen(false)}
              className="text-center rounded-full bg-ink text-ink-foreground px-5 py-3 text-sm font-bold"
            >
              Sign In
            </Link>
          </li>
        </ul>
      </div>
    </header>
  )
}

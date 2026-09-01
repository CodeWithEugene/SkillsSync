import {
  Briefcase,
  FileText,
  ListChecks,
  Map,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react"

export type AppNavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export type AppNavGroup = {
  label: string
  items: AppNavItem[]
}

export const NAV_GROUPS: AppNavGroup[] = [
  {
    label: "Roadmap",
    items: [
      { href: "/dashboard", label: "Overview", icon: Map },
      { href: "/roadmap", label: "Roadmap", icon: ListChecks },
    ],
  },
  {
    label: "Proof",
    items: [
      { href: "/evidence", label: "Documents", icon: FileText },
      { href: "/skills", label: "Skills", icon: Sparkles },
    ],
  },
  {
    label: "Market",
    items: [{ href: "/jobs", label: "Job Match", icon: Briefcase }],
  },
  {
    label: "Account",
    items: [{ href: "/you", label: "You", icon: User }],
  },
]

/** Thumb-reach destinations on small screens. */
export const MOBILE_NAV: AppNavItem[] = [
  { href: "/dashboard", label: "Roadmap", icon: Map },
  { href: "/evidence", label: "Proof", icon: FileText },
  { href: "/roadmap", label: "Plan", icon: ListChecks },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/you", label: "You", icon: User },
]

export function isNavActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(`${href}/`)
}

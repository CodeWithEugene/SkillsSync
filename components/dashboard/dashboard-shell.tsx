"use client"

import type React from "react"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Menu } from "lucide-react"
import { AppSidebar } from "@/components/dashboard/app-sidebar"
import { MobileNav } from "@/components/dashboard/mobile-nav"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { TooltipProvider } from "@/components/ui/tooltip"
import type { SidebarSnapshot } from "@/lib/dashboard/next-step"

type DashboardShellProps = {
  children: React.ReactNode
  snapshot: SidebarSnapshot
}

export function DashboardShell({ children, snapshot }: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-svh bg-background md:gap-3 md:p-3">
        <aside
          className={`relative hidden h-full shrink-0 rounded-xl border border-sidebar-border bg-sidebar shadow-sm transition-[width] duration-200 md:flex md:flex-col ${
            collapsed ? "w-[72px]" : "w-[272px]"
          }`}
        >
          <AppSidebar snapshot={snapshot} collapsed={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="absolute top-5 -right-3 z-10 hidden size-6 items-center justify-center rounded-full border border-border bg-background text-xs text-muted-foreground shadow-sm md:flex hover:text-foreground"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? "›" : "‹"}
          </button>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <header className="flex h-14 items-center justify-between gap-3 border-b border-border px-4 md:hidden">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => setMobileOpen(true)}
              aria-label="Open Menu"
            >
              <Menu className="size-5" />
            </Button>
            <Link href="/dashboard" className="flex min-w-0 items-center">
              <Image
                src="/logo.png"
                alt="SkillSync"
                width={595}
                height={118}
                priority
                className="h-8 w-auto max-w-[160px] object-contain object-left"
              />
            </Link>
            <span className="w-9" aria-hidden />
          </header>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetContent
              side="left"
              className="top-3 bottom-3 left-3 h-[calc(100svh-1.5rem)] w-[min(288px,calc(100vw-1.5rem))] rounded-xl border p-0 gap-0 sm:max-w-[288px]"
            >
              <SheetTitle className="sr-only">App menu</SheetTitle>
              <AppSidebar snapshot={snapshot} onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          <main className="mx-auto w-full max-w-6xl flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8 lg:px-8 pb-24 md:pb-8">
            {children}
          </main>
          <MobileNav />
        </div>
      </div>
    </TooltipProvider>
  )
}

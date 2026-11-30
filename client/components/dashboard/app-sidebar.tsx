"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Upload } from "lucide-react"
import { LogoutButton } from "@/components/auth/logout-button"
import { NAV_GROUPS, isNavActive } from "@/components/dashboard/nav-items"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ThemeToggle } from "@/components/theme-toggle"
import { nextStep, type SidebarSnapshot } from "@/lib/dashboard/next-step"
import { cn } from "@/lib/utils"

type AppSidebarProps = {
  snapshot: SidebarSnapshot
  collapsed?: boolean
  onNavigate?: () => void
}

export function AppSidebar({ snapshot, collapsed = false, onNavigate }: AppSidebarProps) {
  const pathname = usePathname()
  const step = nextStep(snapshot)

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-sidebar text-sidebar-foreground">
      <div className={cn("flex h-16 items-center border-b border-sidebar-border px-3", collapsed && "justify-center")}>
        <Link href="/dashboard" onClick={onNavigate} className="flex min-w-0 items-center">
          {collapsed ? (
            <Image src="/favicon.svg" alt="SkillSync" width={28} height={28} className="shrink-0" />
          ) : (
            <Image
              src="/logo.png"
              alt="SkillSync"
              width={595}
              height={118}
              priority
              className="h-8 w-auto max-w-[180px] object-contain object-left"
            />
          )}
        </Link>
      </div>

      <ScrollArea className="flex-1">
        <div className={cn("space-y-4 p-3", collapsed && "px-2")}>
          {!collapsed && (
            <Card className="gap-0 py-0 shadow-none">
              <CardContent className="space-y-3 p-3">
              <div className="space-y-1">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Heading toward
                </p>
                <p className="text-sm font-semibold leading-snug line-clamp-2">{snapshot.target}</p>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Readiness
                  </p>
                  <p className="text-sm font-semibold tabular-nums">
                    {snapshot.score === null ? "—" : `${snapshot.score}/100`}
                  </p>
                </div>
                <Progress value={snapshot.score ?? 0} />
              </div>
              <p className="text-xs text-muted-foreground">
                {snapshot.skillCount} skill{snapshot.skillCount === 1 ? "" : "s"} from{" "}
                {snapshot.documentCount} file{snapshot.documentCount === 1 ? "" : "s"}
              </p>
              <Separator />
              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Next
                </p>
                <p className="text-sm font-medium leading-snug">{step.label}</p>
                <p className="text-xs text-muted-foreground leading-snug">{step.detail}</p>
                <Button asChild size="sm" className="w-full">
                  <Link href={step.href} onClick={onNavigate}>
                    {step.href.includes("upload") ? (
                      <>
                        <Upload className="size-3.5" />
                        Continue
                      </>
                    ) : (
                      "Continue"
                    )}
                  </Link>
                </Button>
              </div>
              </CardContent>
            </Card>
          )}

          {collapsed && (
            <Button asChild size="icon" variant="outline" className="w-full">
              <Link href="/evidence?upload=1" onClick={onNavigate} aria-label="Upload Proof">
                <Upload className="size-4" />
              </Link>
            </Button>
          )}

          <nav className="space-y-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="space-y-1">
                {!collapsed && (
                  <p className="px-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {group.label}
                  </p>
                )}
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon
                    const active = isNavActive(pathname, item.href)
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          title={collapsed ? item.label : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm capitalize transition-colors",
                            active
                              ? "bg-sidebar-accent font-medium text-foreground"
                              : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                            collapsed && "justify-center px-0",
                          )}
                        >
                          <Icon className={cn("size-4 shrink-0", active && "text-primary")} />
                          {!collapsed && item.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </div>
      </ScrollArea>

      <div className={cn("border-t border-sidebar-border p-3 space-y-2", collapsed && "flex flex-col items-center")}>
        {!collapsed && (
          <div className="flex items-center gap-2 px-1">
            <Avatar size="sm">
              <AvatarFallback>{snapshot.firstName.slice(0, 1).toUpperCase()}</AvatarFallback>
            </Avatar>
            <p className="truncate text-sm font-medium">{snapshot.firstName}</p>
          </div>
        )}
        <div className={cn("flex items-center gap-1", collapsed && "flex-col")}>
          {!collapsed && <LogoutButton className="min-w-0 flex-1" />}
          <ThemeToggle />
        </div>
      </div>
    </div>
  )
}

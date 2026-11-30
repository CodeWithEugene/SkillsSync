"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { CareerPicker, type PickedCareer } from "@/components/career/career-picker"
import { requestCareerGuidance } from "@/lib/request-career-guidance"
import { notify } from "@/lib/notify"
import { Loader2 } from "lucide-react"

type CareerTitleProps = {
  socCode: string | null
  socTitle: string | null
  careerGoal: string | null
  onSaved?: (title: string) => void
}

export function CareerTitle({ socCode, socTitle, careerGoal, onSaved }: CareerTitleProps) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(socTitle ?? careerGoal ?? "Your career")
  const [hasSoc, setHasSoc] = useState(!!socCode)
  const [picked, setPicked] = useState<PickedCareer | null>(null)
  const [saving, setSaving] = useState(false)

  async function save() {
    if (!picked) return
    setSaving(true)
    try {
      const res = await fetch("/api/profile/career", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ socCode: picked.socCode }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Couldn't save that career.")
      setTitle(data.socTitle)
      setHasSoc(true)
      setOpen(false)
      setPicked(null)
      onSaved?.(data.socTitle)
      notify.success("Career updated", `Now scoring against ${data.socTitle}.`)
      void requestCareerGuidance()
    } catch (e) {
      notify.error("Couldn't save career", e instanceof Error ? e.message : "Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-left text-base font-semibold text-foreground underline decoration-border underline-offset-4 hover:text-primary hover:decoration-primary sm:text-lg"
      >
        {title}
        <span className="ml-2 align-middle text-sm font-sans font-medium text-muted-foreground">
          Change
        </span>
      </button>
      {!hasSoc && (
        <p className="text-sm text-muted-foreground">
          Pick a specific job title so we can score you against it.
        </p>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="sm:max-w-lg sm:mx-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>Your target career</SheetTitle>
            <SheetDescription>
              Every score on Overview is against this job — not a generic average.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <CareerPicker value={picked} onChange={setPicked} autoFocus />
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={save} disabled={!picked || saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              Save
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { notify } from "@/lib/notify"
import { Loader2 } from "lucide-react"

export type GapItem = { skill: string; importance: string; suggestion: string }

type GapSheetProps = {
  gap: GapItem | null
  onClose: () => void
}

export function GapSheet({ gap, onClose }: GapSheetProps) {
  const router = useRouter()
  const [view, setView] = useState<"actions" | "course">("actions")
  const [courseName, setCourseName] = useState("")
  const [provider, setProvider] = useState("")
  const [saving, setSaving] = useState(false)

  function handleOpenChange(open: boolean) {
    if (!open) {
      setView("actions")
      setCourseName("")
      setProvider("")
      onClose()
    }
  }

  async function addCourse() {
    if (!gap || !courseName.trim()) return
    setSaving(true)
    try {
      const res = await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: courseName.trim(),
          provider: provider.trim() || undefined,
          status: "planned",
          skillTags: [gap.skill],
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error((data as { error?: string }).error || "Couldn't add that course.")
      }
      notify.success("Course added", `${courseName.trim()} is on your plan.`)
      handleOpenChange(false)
    } catch (e) {
      notify.error("Couldn't add course", e instanceof Error ? e.message : "Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={!!gap} onOpenChange={handleOpenChange}>
      <SheetContent side="bottom" className="sm:max-w-lg sm:mx-auto rounded-t-2xl">
        {gap && view === "actions" && (
          <>
            <SheetHeader>
              <SheetTitle>Close {gap.skill}</SheetTitle>
              <SheetDescription>{gap.suggestion}</SheetDescription>
            </SheetHeader>
            <SheetFooter className="sm:flex-col gap-2">
              <Button onClick={() => router.push("/evidence?upload=1")}>
                Upload Proof of {gap.skill}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setCourseName("")
                  setView("course")
                }}
              >
                Add a Course That Covers It
              </Button>
            </SheetFooter>
          </>
        )}
        {gap && view === "course" && (
          <>
            <SheetHeader>
              <SheetTitle>Add a Course</SheetTitle>
              <SheetDescription>
                We&apos;ll tag it with {gap.skill} so it stays tied to this gap.
              </SheetDescription>
            </SheetHeader>
            <div className="grid gap-3 px-4">
              <div className="space-y-1.5">
                <Label htmlFor="course-name">Course name</Label>
                <Input
                  id="course-name"
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  placeholder="e.g. Intro to Python"
                  autoFocus
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="course-provider">Provider (optional)</Label>
                <Input
                  id="course-provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  placeholder="e.g. Coursera"
                />
              </div>
            </div>
            <SheetFooter>
              <Button variant="outline" onClick={() => setView("actions")} disabled={saving}>
                Back
              </Button>
              <Button onClick={addCourse} disabled={!courseName.trim() || saving}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                Add Course
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

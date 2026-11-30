"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { PageHeader } from "@/components/ui/page-header"
import { DocumentUpload } from "@/components/documents/document-upload"
import { PaymentModal } from "@/components/documents/payment-modal"
import { CareerTitle } from "@/components/home/career-title"
import { GapSheet, type GapItem } from "@/components/home/gap-sheet"
import { HomeScored } from "@/components/home/home-scored"
import { useUploadSession } from "@/components/evidence/use-upload-session"
import { requestCareerGuidance } from "@/lib/request-career-guidance"
import type { CareerGuidance, Course, Document, ExtractedSkill, SkillHistory } from "@server/lib/db"
import { IdeaGrid, StatGrid, StepRail, LOOP_STEPS, PROOF_IDEAS, READING_STEPS } from "@/components/dashboard/page-fill"
import { DOCUMENT_ACCEPT_LABEL } from "@server/lib/documents/types"
import { Loader2, Upload } from "lucide-react"

type HomeClientProps = {
  firstName: string
  socCode: string | null
  socTitle: string | null
  careerGoal: string | null
  initialDocuments: Document[]
  initialSkills: ExtractedSkill[]
  initialGuidance: CareerGuidance | null
  initialCourses: Course[]
  initialHistory: SkillHistory[]
}

function dayGreeting(name: string) {
  const hour = new Date().getHours()
  const when = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
  return `${when}, ${name}`
}

export function HomeClient({
  firstName,
  socCode,
  socTitle,
  careerGoal,
  initialDocuments,
  initialSkills,
  initialGuidance,
  initialCourses,
  initialHistory,
}: HomeClientProps) {
  const [documents, setDocuments] = useState(initialDocuments)
  const [skills, setSkills] = useState(initialSkills)
  const [guidance, setGuidance] = useState(initialGuidance)
  const [history, setHistory] = useState(initialHistory)
  const [careerLabel, setCareerLabel] = useState(socTitle ?? careerGoal ?? "Your career")
  const [activeGap, setActiveGap] = useState<GapItem | null>(null)
  const [scoring, setScoring] = useState(false)
  const guidancePosted = useRef(false)
  const upload = useUploadSession()

  const processing = documents.filter((d) => d.status === "PROCESSING")
  const hasSkills = skills.length > 0
  const failedOnly = documents.length > 0 && !hasSkills && processing.length === 0
  const state: "A" | "B" | "C" =
    processing.length > 0 && !hasSkills ? "B" : !hasSkills ? "A" : "C"

  async function refreshDocs() {
    const res = await fetch("/api/documents")
    if (res.ok) setDocuments(await res.json())
  }

  async function refreshSkills() {
    const res = await fetch("/api/skills")
    if (res.ok) setSkills(await res.json())
  }

  async function refreshHistory() {
    const res = await fetch("/api/skill-history")
    if (res.ok) {
      const data = await res.json()
      setHistory(Array.isArray(data) ? data : [])
    }
  }

  useEffect(() => {
    if (state !== "B") return
    let cancelled = false

    async function poll() {
      const docsRes = await fetch("/api/documents")
      if (cancelled) return
      if (docsRes.ok) setDocuments(await docsRes.json())

      const skillsRes = await fetch("/api/skills")
      if (cancelled) return
      if (skillsRes.ok) setSkills(await skillsRes.json())
    }

    const timeout = window.setTimeout(() => {
      void poll()
    }, 0)
    const interval = window.setInterval(() => {
      void poll()
    }, 3000)
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      window.clearInterval(interval)
    }
  }, [state])

  useEffect(() => {
    if (!hasSkills || guidance || guidancePosted.current) return
    guidancePosted.current = true
    setScoring(true)
    void (async () => {
      const next = await requestCareerGuidance()
      if (next) setGuidance(next)
      else {
        const res = await fetch("/api/career-guidance")
        if (res.ok) {
          const data = await res.json()
          if (data) setGuidance(data)
        }
      }
      setScoring(false)
    })()
  }, [hasSkills, guidance])

  useEffect(() => {
    if (!hasSkills || guidance) return
    const id = window.setInterval(async () => {
      const res = await fetch("/api/career-guidance")
      if (!res.ok) return
      const data = await res.json()
      if (data) setGuidance(data)
    }, 4000)
    return () => window.clearInterval(id)
  }, [hasSkills, guidance])

  async function handleUploadComplete() {
    upload.closeUpload()
    guidancePosted.current = false
    setGuidance(null)
    await refreshDocs()
    await refreshSkills()
    await refreshHistory()
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <PageHeader
          title={dayGreeting(firstName)}
          description="Skills you already have, skills the role needs, and what to do to close the gap."
          actions={
            !upload.showUpload && state === "C" ? (
              <Button onClick={() => void upload.startUpload()}>
                <Upload className="size-4" />
                Add Proof
              </Button>
            ) : undefined
          }
        />
        <div className="text-sm text-muted-foreground">
          Heading toward{" "}
          <CareerTitle
            socCode={socCode}
            socTitle={socTitle}
            careerGoal={careerGoal}
            onSaved={(title) => {
              setCareerLabel(title)
              guidancePosted.current = false
              setGuidance(null)
            }}
          />
        </div>
      </div>

      {state === "A" && (
        <section className="space-y-6">
          <StatGrid
            items={[
              { label: "Files", value: String(documents.length), hint: "Waiting on proof" },
              { label: "Skills", value: "0", hint: "Extracted after upload" },
              { label: "Score", value: "—", hint: `Vs ${careerLabel}` },
              { label: "Gaps", value: "—", hint: "Named after the first extract" },
            ]}
          />

          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-lg font-semibold">
                {failedOnly
                  ? "That file didn't yield skills. Try another piece of proof."
                  : "Upload what you've been learning."}
              </h2>
              <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
                {DOCUMENT_ACCEPT_LABEL}. 20 KES per file, paid via M-PESA. We quote skills from the
                pages — we do not take a CV you typed yourself.
              </p>
              {upload.showUpload ? (
                <DocumentUpload
                  onUploadComplete={handleUploadComplete}
                  onPaymentRequired={() => upload.setShowPaymentModal(true)}
                />
              ) : (
                <Button size="lg" onClick={() => void upload.startUpload()}>
                  <Upload className="size-4" />
                  Upload Proof · 20 KES
                </Button>
              )}
            </CardContent>
          </Card>

          <StepRail heading="How the roadmap is built" steps={LOOP_STEPS} />
          <IdeaGrid heading="Good files to start with" ideas={PROOF_IDEAS} />
        </section>
      )}

      {state === "B" && (
        <section className="space-y-6">
          <StatGrid
            items={[
              { label: "Files", value: String(documents.length), hint: "In your private bucket" },
              { label: "Skills", value: "0", hint: "Named in a moment" },
              { label: "Score", value: "—", hint: `Vs ${careerLabel}` },
              { label: "Reading", value: String(processing.length), hint: "Usually under a minute" },
            ]}
          />
          <div className="flex items-center gap-3 text-sm">
            <Loader2 className="size-4 animate-spin text-primary" />
            Reading your document…
          </div>
          <ul className="space-y-2">
            {processing.map((doc) => (
              <li key={doc.id} className="truncate rounded-md border border-border px-3 py-2 text-sm">
                {doc.filename}
              </li>
            ))}
          </ul>
          <StepRail heading="What is happening" steps={READING_STEPS} />
        </section>
      )}

      {state === "C" && (
        <>
          {upload.showUpload && (
            <DocumentUpload
              onUploadComplete={handleUploadComplete}
              onPaymentRequired={() => upload.setShowPaymentModal(true)}
            />
          )}
          <HomeScored
            careerLabel={careerLabel}
            scoring={scoring}
            guidance={guidance}
            documents={documents}
            skills={skills}
            courses={initialCourses}
            history={history}
            showUpload={upload.showUpload}
            onUpload={() => void upload.startUpload()}
            onOpenGap={setActiveGap}
          />
        </>
      )}

      <PaymentModal
        open={upload.showPaymentModal}
        onClose={() => upload.setShowPaymentModal(false)}
        onSuccess={upload.onPaymentSuccess}
      />
      <GapSheet gap={activeGap} onClose={() => setActiveGap(null)} />
    </div>
  )
}

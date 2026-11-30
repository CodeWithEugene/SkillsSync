"use client"

import { useEffect, useState } from "react"
import { DocumentUpload } from "@/components/documents/document-upload"
import { DocumentList } from "@/components/documents/document-list"
import { PaymentModal } from "@/components/documents/payment-modal"
import { SkillsGrid } from "@/components/skills/skills-grid"
import { Button } from "@/components/ui/button"
import { useUploadSession } from "@/components/evidence/use-upload-session"
import { notify } from "@/lib/notify"
import type { Document, ExtractedSkill } from "@server/lib/db"
import { PageHeader } from "@/components/ui/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { DOCUMENT_ACCEPT_LABEL } from "@server/lib/documents/types"
import {
  IdeaGrid,
  StatGrid,
  StepRail,
  LOOP_STEPS,
  PROOF_IDEAS,
  clipLabel,
  countSkillTypes,
  uniqueSkillNames,
} from "@/components/dashboard/page-fill"
import { Upload } from "lucide-react"

export function EvidenceClient() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [skills, setSkills] = useState<ExtractedSkill[]>([])
  const [docsLoading, setDocsLoading] = useState(true)
  const [skillsLoading, setSkillsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const upload = useUploadSession()

  async function fetchDocuments() {
    try {
      const response = await fetch("/api/documents")
      if (response.ok) setDocuments(await response.json())
    } catch (error) {
      console.error("Failed to fetch documents:", error)
    } finally {
      setDocsLoading(false)
    }
  }

  async function fetchSkills() {
    try {
      const res = await fetch("/api/skills")
      if (res.ok) setSkills(await res.json())
    } catch (error) {
      console.error("Failed to fetch skills:", error)
    } finally {
      setSkillsLoading(false)
    }
  }

  useEffect(() => {
    document.title = "Evidence | SkillSync"
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDocuments()
      void fetchSkills()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const hasProcessing = documents.some((d) => d.status === "PROCESSING")
  useEffect(() => {
    if (!hasProcessing) return
    const id = window.setInterval(() => {
      void fetchDocuments()
      void fetchSkills()
    }, 3000)
    return () => window.clearInterval(id)
  }, [hasProcessing])

  const handleDelete = async (doc: Document) => {
    setDeletingId(doc.id)
    try {
      const res = await fetch(`/api/documents/${doc.id}`, { method: "DELETE" })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Delete failed")
      }
      await fetchDocuments()
      await fetchSkills()
      notify.success("Document removed", `${doc.filename} has been deleted.`)
    } catch (err) {
      notify.error(
        "Couldn't delete document",
        err instanceof Error ? err.message : "Try again in a moment.",
      )
    } finally {
      setDeletingId(null)
    }
  }

  const types = countSkillTypes(skills)
  const completed = documents.filter((d) => d.status === "COMPLETED").length
  const failed = documents.filter((d) => d.status === "FAILED").length
  const processing = documents.filter((d) => d.status === "PROCESSING").length
  const empty = !docsLoading && documents.length === 0
  const fileChips = documents
    .slice(0, 1)
    .map((doc) => clipLabel(doc.filename.replace(/\.[^.]+$/, "") || doc.filename, 16))
  const { names: skillChips } = uniqueSkillNames(skills, 1)
  const peopleChips = uniqueSkillNames(
    skills.filter((skill) => skill.skillType === "soft" || skill.skillType === "transferable"),
    1,
  ).names
  const readHint =
    processing === 1
      ? "One still reading"
      : processing > 1
        ? `${processing} still reading`
        : documents.length === 0
          ? "Waiting on a first file"
          : "Extract finished"

  return (
    <div className="space-y-8">
      <PageHeader
        title="Your Proof"
        description={`Course notes, certificates, slides, transcripts. ${DOCUMENT_ACCEPT_LABEL}. 20 KES per file via M-PESA.`}
        actions={
          !upload.showUpload ? (
            <Button onClick={() => void upload.startUpload()} className="gap-2">
              <Upload className="size-4" />
              Upload · 20 KES
            </Button>
          ) : undefined
        }
      />

      <StatGrid
        filled
        items={[
          {
            label: "Documents",
            value: docsLoading ? "—" : String(documents.length),
            hint: failed ? `${failed} failed` : "Private to you",
            chips: fileChips.slice(0, 1),
          },
          {
            label: "Read",
            value: docsLoading ? "—" : String(completed),
            hint: readHint,
            chips: completed
              ? documents
                  .filter((doc) => doc.status === "COMPLETED")
                  .slice(0, 1)
                  .map((doc) => clipLabel(doc.filename.replace(/\.[^.]+$/, "") || doc.filename, 16))
              : undefined,
          },
          {
            label: "Skills",
            value: skillsLoading ? "—" : String(skills.length),
            hint: skills.length ? `${types.technical} technical` : "Named from the files",
            chips: skillChips.slice(0, 1),
          },
          {
            label: "Soft / transferable",
            value: skillsLoading ? "—" : String(types.soft + types.transferable),
            hint: skills.length
              ? `${types.soft} soft · ${types.transferable} transferable`
              : "After the first extract",
            chips: peopleChips.slice(0, 1),
          },
        ]}
      />

      <PaymentModal
        open={upload.showPaymentModal}
        onClose={() => upload.setShowPaymentModal(false)}
        onSuccess={upload.onPaymentSuccess}
      />

      {upload.showUpload && (
        <DocumentUpload
          onUploadComplete={() => {
            void fetchDocuments()
            void fetchSkills()
            upload.closeUpload()
          }}
          onPaymentRequired={() => upload.setShowPaymentModal(true)}
        />
      )}

      {docsLoading && (
        <p className="text-sm text-muted-foreground">Loading documents…</p>
      )}

      {empty && (
        <div className="space-y-10">
          <Card>
            <CardContent className="p-6 space-y-2">
              <h2 className="text-lg font-semibold">Nothing Uploaded Yet</h2>
              <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
                A marked assignment, transcript, certificate (photo is fine), or project write-up.
                We quote skills from the file — we do not take a CV you typed yourself.
              </p>
            </CardContent>
          </Card>
          <StepRail heading="What happens after upload" steps={LOOP_STEPS} />
          <IdeaGrid heading="Good files to start with" ideas={PROOF_IDEAS} />
        </div>
      )}

      {!empty && (
        <section className="space-y-4">
          <p className="text-sm font-medium">Documents · {documents.length}</p>
          {docsLoading ? (
            <p className="text-sm text-muted-foreground">Loading documents…</p>
          ) : (
            <DocumentList documents={documents} onDelete={handleDelete} deletingId={deletingId} />
          )}
        </section>
      )}

      {!skillsLoading && skills.length > 0 && (
        <section className="space-y-4">
          <p className="text-sm font-medium">
            Skills from these files · {skills.length}
          </p>
          <SkillsGrid skills={skills} />
        </section>
      )}

      {!skillsLoading && documents.length > 0 && skills.length === 0 && !hasProcessing && (
        <p className="text-sm text-muted-foreground max-w-xl leading-relaxed">
          No skills from these files yet. A failed extract usually means a scan or a file with
          almost no text — try a PDF with selectable words.
        </p>
      )}
    </div>
  )
}

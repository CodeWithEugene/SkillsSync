"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { SkillCertificateData } from "@server/lib/skill-certificate"
import {
  exportCertificatePng,
  triggerCertificatePrint,
} from "@/lib/certificate-export"
import { SkillCertificateDocument } from "@/components/skills/skill-certificate-document"
import { Button } from "@/components/ui/button"
import { Download, ExternalLink, Loader2, Printer } from "lucide-react"
import { notify } from "@/lib/notify"

export default function SkillCertificatePage() {
  const searchParams = useSearchParams()
  const certificateRef = useRef<HTMLDivElement>(null)
  const [certificate, setCertificate] = useState<SkillCertificateData | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/skills/certificate")
        if (res.ok) {
          const data = await res.json()
          setCertificate(data.certificate)
        }
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  useEffect(() => {
    if (!certificate || searchParams.get("print") !== "1") return
    const timer = window.setTimeout(() => triggerCertificatePrint(), 600)
    return () => window.clearTimeout(timer)
  }, [certificate, searchParams])

  const handleDownloadPng = useCallback(async () => {
    if (!certificateRef.current || !certificate) return
    setDownloading(true)
    try {
      await exportCertificatePng(certificateRef.current, `${certificate.certificateId}.png`)
      notify.success("Certificate downloaded", "Saved as PNG.")
    } catch (error) {
      console.error("Certificate PNG export failed:", error)
      notify.error("Download failed", "Could not export the certificate image.")
    } finally {
      setDownloading(false)
    }
  }, [certificate])

  const handlePrintPdf = useCallback(() => {
    triggerCertificatePrint()
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" />
        Loading certificate…
      </div>
    )
  }

  if (!certificate) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-16 text-center">
        <p className="text-muted-foreground">
          Upload proof and extract skills before opening your certificate.
        </p>
        <Button asChild>
          <Link href="/evidence?upload=1">Add Proof</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="certificate-print-page space-y-6">
      <div className="certificate-toolbar flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-[-0.03em]">Skill Certificate</h1>
          <p className="text-sm text-muted-foreground">
            Download or print your SkillSync industry verified skills certificate.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/skills">Back to Skills</Link>
          </Button>
          <Button variant="outline" onClick={handlePrintPdf}>
            <Printer className="size-4 mr-2" />
            Print / Save PDF
          </Button>
          <Button onClick={handleDownloadPng} disabled={downloading}>
            {downloading ? (
              <Loader2 className="size-4 animate-spin mr-2" />
            ) : (
              <Download className="size-4 mr-2" />
            )}
            Download PNG
          </Button>
          {certificate.txUrl ? (
            <Button variant="secondary" asChild>
              <a href={certificate.txUrl} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="size-4 mr-2" />
                View on BaseScan
              </a>
            </Button>
          ) : null}
        </div>
      </div>

      <div className="mx-auto print:max-w-none print:mx-0">
        <SkillCertificateDocument ref={certificateRef} certificate={certificate} />
      </div>
    </div>
  )
}

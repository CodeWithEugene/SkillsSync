"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { ExtractedSkill } from "@server/lib/db"
import type { SkillCertificateData } from "@server/lib/skill-certificate"
import {
  exportCertificatePng,
  openCertificatePrintView,
} from "@/lib/certificate-export"
import { RecordOnBase } from "@/components/skills/record-on-base"
import { SkillCertificateDocument } from "@/components/skills/skill-certificate-document"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  Download,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
} from "lucide-react"
import { notify } from "@/lib/notify"

type SkillBlockchainPanelProps = {
  skills: ExtractedSkill[]
  showTitle?: boolean
  withCard?: boolean
}

export function SkillBlockchainPanel({
  skills,
  showTitle = true,
  withCard = true,
}: SkillBlockchainPanelProps) {
  const certificateRef = useRef<HTMLDivElement>(null)
  const [certificate, setCertificate] = useState<SkillCertificateData | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  const refreshCertificate = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/skills/certificate")
      if (res.ok) {
        const data = await res.json()
        setCertificate(data.certificate)
      } else {
        setCertificate(null)
      }
    } catch {
      setCertificate(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch("/api/skills/certificate")
        if (cancelled) return
        if (res.ok) {
          const data = await res.json()
          if (!cancelled) setCertificate(data.certificate)
        } else if (!cancelled) {
          setCertificate(null)
        }
      } catch {
        if (!cancelled) setCertificate(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [skills.length])

  const handleDownloadPng = async () => {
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
  }

  const handlePrintPdf = () => {
    openCertificatePrintView()
  }

  const inner = (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Permanently attest your extracted skills on Base, then download a
        formatted SkillSync certificate or inspect the live record on-chain.
      </p>

      <RecordOnBase skills={skills} onRecorded={refreshCertificate} embedded />

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading certificate…
        </div>
      ) : certificate ? (
        <div className="space-y-4">
          {certificate.isStale ? (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              Your skills changed after the last on-chain record. Download the
              draft below, then record again to refresh the live attestation.
            </div>
          ) : null}

          <SkillCertificateDocument
            ref={certificateRef}
            certificate={certificate}
            compact
          />

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="default"
              onClick={handleDownloadPng}
              disabled={downloading}
            >
              {downloading ? (
                <Loader2 className="size-4 animate-spin mr-2" />
              ) : (
                <Download className="size-4 mr-2" />
              )}
              Download PNG
            </Button>
            <Button type="button" variant="outline" onClick={handlePrintPdf}>
              <FileText className="size-4 mr-2" />
              Open / Print PDF
            </Button>
            {certificate.txUrl ? (
              <Button type="button" variant="outline" asChild>
                <a
                  href={certificate.txUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="size-4 mr-2" />
                  View on BaseScan
                </a>
              </Button>
            ) : null}
            <Button type="button" variant="ghost" asChild>
              <Link href="/skills/certificate">Full certificate page</Link>
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )

  if (!withCard) return inner

  return (
    <Card>
      {showTitle ? (
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ShieldCheck className="size-4 text-[#0190fe]" />
            Industry Verified Skills Certificate
          </CardTitle>
        </CardHeader>
      ) : null}
      <CardContent className={showTitle ? undefined : "p-4 sm:p-6"}>
        {inner}
      </CardContent>
    </Card>
  )
}

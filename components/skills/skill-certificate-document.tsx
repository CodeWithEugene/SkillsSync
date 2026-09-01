"use client"

import Image from "next/image"
import { forwardRef } from "react"
import {
  formatCertificateDate,
  shortHash,
  type SkillCertificateData,
} from "@/lib/skill-certificate"
import { Badge } from "@/components/ui/badge"
import { ShieldCheck, Link2 } from "lucide-react"
import { cn } from "@/lib/utils"

type SkillCertificateDocumentProps = {
  certificate: SkillCertificateData
  className?: string
  compact?: boolean
}

export const SkillCertificateDocument = forwardRef<
  HTMLDivElement,
  SkillCertificateDocumentProps
>(function SkillCertificateDocument({ certificate, className, compact }, ref) {
  const statusLabel = certificate.isStale
    ? "Update available — skills changed since last record"
    : certificate.recordedOnChain
      ? "Verified on Base"
      : "Draft — not yet recorded on-chain"

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-2xl border-2 border-[#0190fe]/25 bg-white text-[#020609] shadow-sm",
        compact ? "p-5 sm:p-6" : "p-6 sm:p-8",
        className,
      )}
      style={{ background: "#ffffff", color: "#020609" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 rounded-xl border border-[#0190fe]/15"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-[#0190fe]/5"
      />

      <div className="relative space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <Image
              src="/logo.png"
              alt="SkillSync"
              width={160}
              height={40}
              className="h-8 w-auto object-contain object-left"
            />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0190fe]">
                Industry Verified Skills
              </p>
              <h3
                className={cn(
                  "font-bold tracking-[-0.03em] text-[#020609]",
                  compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl",
                )}
              >
                Skill Certificate
              </h3>
            </div>
          </div>

          <div className="text-right space-y-2">
            <Badge
              variant="secondary"
              className={cn(
                "gap-1 border font-medium",
                certificate.recordedOnChain && !certificate.isStale
                  ? "border-[#0190fe]/30 bg-[#0190fe]/10 text-[#0190fe]"
                  : certificate.isStale
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-700"
                    : "border-slate-300 bg-slate-100 text-slate-600",
              )}
            >
              <ShieldCheck className="size-3.5" />
              {statusLabel}
            </Badge>
            <p className="text-xs text-slate-500">Certificate ID</p>
            <p className="font-mono text-sm font-semibold text-[#020609]">
              {certificate.certificateId}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Issued To
            </p>
            <p className="mt-1 text-lg font-semibold text-[#020609]">
              {certificate.holderLabel}
            </p>
            {certificate.careerTarget ? (
              <p className="mt-1 text-sm text-slate-600">
                Target career · {certificate.careerTarget}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Attestation
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {certificate.recordedOnChain
                ? formatCertificateDate(certificate.recordedAt)
                : "Pending on-chain record"}
            </p>
            <p className="mt-1 text-sm text-slate-600">{certificate.chainName}</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Verified Skills
            </p>
            <p className="text-sm text-slate-600">
              {certificate.uniqueSkillCount} unique · {certificate.skillCount} total
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {certificate.topSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-[#0190fe]/20 bg-[#0190fe]/5 px-3 py-1 text-xs font-medium text-[#020609]"
              >
                {skill}
              </span>
            ))}
          </div>
          <div className="mt-4 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
            <p>Technical · {certificate.technicalCount}</p>
            <p>Soft · {certificate.softCount}</p>
            <p>Transferable · {certificate.transferableCount}</p>
          </div>
        </div>

        <div className="grid gap-3 rounded-xl border border-dashed border-[#0190fe]/25 bg-[#0190fe]/[0.03] p-4 text-xs sm:grid-cols-2">
          <div>
            <p className="font-medium uppercase tracking-wide text-slate-500">
              Profile Hash
            </p>
            <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-slate-700">
              {shortHash(certificate.profileHash, 14, 10)}
            </p>
          </div>
          <div>
            <p className="font-medium uppercase tracking-wide text-slate-500">
              Wallet
            </p>
            <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-slate-700">
              {certificate.walletAddress
                ? shortHash(certificate.walletAddress, 8, 6)
                : "Not linked"}
            </p>
          </div>
        </div>

        {certificate.recordedOnChain ? (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Link2 className="size-3.5 text-[#0190fe]" />
              Permanently recorded on {certificate.chainName}
            </span>
            {certificate.txUrl ? (
              <a
                href={certificate.txUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0190fe] hover:underline"
              >
                View transaction
              </a>
            ) : null}
            {certificate.contractUrl ? (
              <a
                href={certificate.contractUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#0190fe] hover:underline"
              >
                View contract
              </a>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Record this certificate on Base to make the profile hash permanently verifiable
            on-chain. Your documents stay private — only the hash is public.
          </p>
        )}
      </div>
    </div>
  )
})

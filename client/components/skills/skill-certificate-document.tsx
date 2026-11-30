"use client"

import { forwardRef, useEffect } from "react"
import {
  formatCertificateDate,
  shortHash,
  type SkillCertificateData,
} from "@server/lib/skill-certificate"
import { loadCertificateFonts } from "@/lib/certificate-export"
import { CERTIFICATE_HEIGHT, CERTIFICATE_WIDTH } from "@/lib/certificate-dimensions"
import { cn } from "@/lib/utils"

type SkillCertificateDocumentProps = {
  certificate: SkillCertificateData
  className?: string
  compact?: boolean
}

const W = CERTIFICATE_WIDTH
const H = CERTIFICATE_HEIGHT

const C = {
  paper: "#fbf8f1",
  ink: "#1c1917",
  muted: "#57534e",
  cobalt: "#0190fe",
  gold: "#b08d3a",
  goldSoft: "#d4bc7a",
  line: "#e7e0d4",
} as const

const DISPLAY = 'var(--font-cert-display, "Playfair Display"), Georgia, "Times New Roman", serif'
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif'

const MAX_SKILLS = 8

function LogoMark({ size }: { size: number }) {
  return (
    <span
      style={{
        display: "block",
        width: size,
        height: size,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png"
        alt=""
        width={size * 5}
        height={size}
        crossOrigin="anonymous"
        style={{ height: size, width: "auto", maxWidth: "none", display: "block" }}
      />
    </span>
  )
}

function Wordmark({ height = 36 }: { height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt="SkillSync"
      width={Math.round(height * 5.03)}
      height={height}
      crossOrigin="anonymous"
      style={{ height, width: "auto", display: "block", margin: "0 auto" }}
    />
  )
}

function Seal({ verified, stale }: { verified: boolean; stale: boolean }) {
  const ring = stale ? "#c27803" : verified ? C.cobalt : C.gold
  const label = stale ? "Update" : verified ? "Verified" : "Draft"

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div
        style={{
          width: 86,
          height: 86,
          borderRadius: "50%",
          border: `2.5px solid ${ring}`,
          boxShadow: `inset 0 0 0 4px ${C.paper}, inset 0 0 0 5px ${C.goldSoft}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: C.paper,
        }}
      >
        <LogoMark size={42} />
      </div>
      <span
        style={{
          fontFamily: SANS,
          fontSize: 8,
          fontWeight: 700,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: ring,
        }}
      >
        {label}
      </span>
    </div>
  )
}

export const SkillCertificateDocument = forwardRef<
  HTMLDivElement,
  SkillCertificateDocumentProps
>(function SkillCertificateDocument({ certificate, className, compact }, ref) {
  const verified = certificate.recordedOnChain && !certificate.isStale
  const stale = certificate.isStale
  const skills = certificate.topSkills.slice(0, MAX_SKILLS)
  const extra = Math.max(0, certificate.uniqueSkillCount - skills.length)
  const scale = compact ? 0.7 : 1

  const issued = certificate.recordedOnChain
    ? formatCertificateDate(certificate.recordedAt)
    : "Pending attestation"

  useEffect(() => {
    loadCertificateFonts().catch(() => {})
  }, [])

  return (
    <div
      className={cn("certificate-export-wrap mx-auto", className)}
      style={{
        width: W * scale,
        height: H * scale,
        position: "relative",
      }}
    >
      <div
        style={
          compact
            ? {
                position: "absolute",
                top: 0,
                left: 0,
                width: W,
                height: H,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }
            : { width: W, height: H }
        }
      >
        <div
          ref={ref}
          className="certificate-canvas"
          style={{
            width: W,
            height: H,
            background: C.paper,
            color: C.ink,
            fontFamily: SANS,
            position: "relative",
            boxSizing: "border-box",
            overflow: "hidden",
          }}
        >
          {/* Outer + inner frames, inset so PNG/print never clips the edge */}
          <div
            style={{
              position: "absolute",
              inset: 18,
              border: `3px solid ${C.cobalt}`,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 28,
              border: `1px solid ${C.goldSoft}`,
              pointerEvents: "none",
            }}
          />

          {/* Three-zone page: header / body / footer */}
          <div
            style={{
              position: "relative",
              height: "100%",
              boxSizing: "border-box",
              padding: "48px 64px 40px",
              display: "grid",
              gridTemplateRows: "auto 1fr auto",
              textAlign: "center",
            }}
          >
            <header>
              <Wordmark height={34} />
              <p
                style={{
                  margin: "14px 0 0",
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: "0.34em",
                  textTransform: "uppercase",
                  color: C.cobalt,
                }}
              >
                Industry Verified Skills
              </p>
              <h1
                style={{
                  margin: "6px 0 0",
                  fontFamily: DISPLAY,
                  fontSize: 32,
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                  color: C.ink,
                  lineHeight: 1.15,
                }}
              >
                Certificate of Competency
              </h1>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  marginTop: 10,
                }}
                aria-hidden
              >
                <span style={{ height: 1, width: 72, background: C.goldSoft }} />
                <span
                  style={{
                    width: 7,
                    height: 7,
                    background: C.cobalt,
                    transform: "rotate(45deg)",
                  }}
                />
                <span style={{ height: 1, width: 72, background: C.goldSoft }} />
              </div>
            </header>

            <section
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                minHeight: 0,
                padding: "8px 0",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: 12,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: C.muted,
                }}
              >
                This is to certify that
              </p>
              <p
                style={{
                  margin: "10px 0 0",
                  fontFamily: DISPLAY,
                  fontSize: 44,
                  fontWeight: 600,
                  lineHeight: 1.05,
                  color: C.ink,
                }}
              >
                {certificate.holderLabel}
              </p>
              {certificate.careerTarget ? (
                <p style={{ margin: "10px 0 0", fontSize: 14, color: C.muted }}>
                  preparing for a career in{" "}
                  <strong style={{ color: C.ink, fontWeight: 600 }}>
                    {certificate.careerTarget}
                  </strong>
                </p>
              ) : null}
              <p
                style={{
                  margin: "14px auto 0",
                  maxWidth: 640,
                  fontSize: 13,
                  lineHeight: 1.55,
                  color: C.muted,
                }}
              >
                has successfully demonstrated{" "}
                <strong style={{ color: C.ink }}>
                  {certificate.uniqueSkillCount} verified skills
                </strong>{" "}
                extracted from documented coursework
                {certificate.recordedOnChain
                  ? `, cryptographically attested on ${certificate.chainName}.`
                  : ". Pending on-chain attestation on Base."}
              </p>

              <p
                style={{
                  margin: "20px 0 8px",
                  fontSize: 9,
                  fontWeight: 700,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: C.cobalt,
                }}
              >
                Verified Competencies
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  columnGap: 24,
                  rowGap: 6,
                  maxWidth: 680,
                  margin: "0 auto",
                  padding: "10px 8px",
                  borderTop: `1px solid ${C.line}`,
                  borderBottom: `1px solid ${C.line}`,
                  textAlign: "left",
                }}
              >
                {skills.map((skill) => (
                  <span
                    key={skill}
                    style={{
                      fontSize: 12,
                      color: C.ink,
                      lineHeight: 1.35,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={skill}
                  >
                    {skill}
                  </span>
                ))}
                {extra > 0 ? (
                  <span style={{ fontSize: 12, color: C.muted, fontStyle: "italic" }}>
                    +{extra} more
                  </span>
                ) : null}
              </div>
              <p style={{ margin: "8px 0 0", fontSize: 11, color: C.muted }}>
                {certificate.technicalCount} technical · {certificate.softCount} soft ·{" "}
                {certificate.transferableCount} transferable
              </p>
            </section>

            <footer>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto 1fr",
                  alignItems: "end",
                  gap: 24,
                  maxWidth: 760,
                  margin: "0 auto",
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ height: 1, background: C.ink, marginBottom: 8 }} />
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: C.ink }}>
                    SkillSync Platform
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: 10, color: C.muted }}>
                    Digital Credential Issuer
                  </p>
                </div>

                <Seal verified={verified} stale={stale} />

                <div style={{ textAlign: "right" }}>
                  <div style={{ height: 1, background: C.ink, marginBottom: 8 }} />
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: C.ink }}>
                    {issued}
                  </p>
                  <p style={{ margin: "2px 0 0", fontSize: 10, color: C.muted }}>
                    Date of Issue
                  </p>
                </div>
              </div>

              <p
                style={{
                  margin: "16px 0 0",
                  fontSize: 9,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: C.muted,
                }}
              >
                ID {certificate.certificateId}
                {" · "}
                {certificate.chainName}
                {certificate.walletAddress
                  ? ` · ${shortHash(certificate.walletAddress, 8, 6)}`
                  : ""}
                {certificate.recordedOnChain
                  ? ` · ${shortHash(certificate.profileHash, 10, 8)}`
                  : ""}
                {certificate.txUrl ? (
                  <span data-export-exclude="true">
                    {" · "}
                    <a
                      href={certificate.txUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: C.cobalt, textTransform: "none", letterSpacing: 0 }}
                    >
                      Verify on BaseScan
                    </a>
                  </span>
                ) : null}
              </p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  )
})

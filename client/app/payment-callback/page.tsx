"use client"

import { useEffect, useState } from "react"

export default function PaymentCallbackPage() {
  const [status, setStatus] = useState<"verifying" | "success" | "failed">(() => {
    if (typeof window === "undefined") return "verifying"
    const params = new URLSearchParams(window.location.search)
    return params.get("reference") ? "verifying" : "failed"
  })

  useEffect(() => {
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "")
    const reference = params.get("reference")
    if (!reference) {
      return
    }

    let cancelled = false
    fetch(`/api/payments/verify?reference=${encodeURIComponent(reference)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        if (data.success) {
          setStatus("success")
          if (window.opener) {
            window.opener.postMessage({ type: "paystack_payment_success", reference }, window.location.origin)
            window.close()
          } else if (window.self !== window.top) {
            window.parent.postMessage({ type: "paystack_payment_success", reference }, window.location.origin)
          } else {
            // Full-page redirect: take user to Documents with upload area visible
            window.location.replace("/evidence?payment=success")
          }
        } else {
          setStatus("failed")
        }
      })
      .catch(() => {
        if (!cancelled) setStatus("failed")
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="landing-shell flex min-h-screen flex-col items-center justify-center gap-4 bg-background py-16 text-center font-sans text-foreground">
      {status === "verifying" && (
        <>
          <div className="size-10 animate-spin rounded-full border-2 border-brand-blue border-t-transparent" />
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-brand-blue">Verifying</p>
          <p className="text-3xl leading-tight font-bold tracking-tight normal-case">One Moment.</p>
        </>
      )}
      {status === "success" && (
        <>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-success">Confirmed</p>
          <h1 className="text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
            Payment Received.
          </h1>
          <p className="max-w-[65ch] text-base leading-relaxed text-landing-muted">
            You can close this window.
          </p>
        </>
      )}
      {status === "failed" && (
        <>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase text-destructive">Failed</p>
          <h1 className="text-balance text-[clamp(2.25rem,1.15rem+2.35vw,4.5rem)] leading-[1.04] font-bold tracking-[-0.045em] normal-case">
            Could Not Verify.
          </h1>
          <p className="max-w-[65ch] text-base leading-relaxed text-landing-muted">
            Please try again from Evidence.
          </p>
        </>
      )}
    </div>
  )
}

"use client"

import { useCallback, useEffect, useState } from "react"
import { notify } from "@/lib/notify"

/**
 * Payment-then-dropzone gate used on Home and Evidence.
 * Honours ?payment=success (Paystack return) and ?upload=1 (gap sheet).
 */
export function useUploadSession() {
  const [showUpload, setShowUpload] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)

  const startUpload = useCallback(async () => {
    if (showUpload) {
      notify.warn(
        "One document at a time",
        "Finish or close the current upload before starting another.",
      )
      return
    }
    const res = await fetch("/api/payments/credits")
    const data = res.ok ? await res.json() : { hasCredit: false }
    if (data.hasCredit) {
      setShowUpload(true)
    } else {
      setShowPaymentModal(true)
    }
  }, [showUpload])

  useEffect(() => {
    if (typeof window === "undefined") return
    const url = new URL(window.location.href)
    const paid = url.searchParams.get("payment") === "success"
    const wantUpload = url.searchParams.get("upload") === "1"
    if (!paid && !wantUpload) return

    url.searchParams.delete("payment")
    url.searchParams.delete("upload")
    const qs = url.searchParams.toString()
    window.history.replaceState({}, "", `${url.pathname}${qs ? `?${qs}` : ""}${url.hash}`)

    const timer = window.setTimeout(() => {
      if (paid) {
        setShowPaymentModal(false)
        setShowUpload(true)
      } else {
        void startUpload()
      }
    }, 0)
    return () => window.clearTimeout(timer)
    // Intentionally once on mount for query-flag handling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    showUpload,
    showPaymentModal,
    setShowPaymentModal,
    startUpload,
    closeUpload: () => setShowUpload(false),
    onPaymentSuccess: () => {
      setShowPaymentModal(false)
      setShowUpload(true)
    },
  }
}

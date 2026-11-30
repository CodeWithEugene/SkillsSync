import { markUploadPaymentCompletedByReference } from "../../../lib/db"
import { notifyPaymentIfNew } from "../../../lib/email/events"
import { paystackVerifyTransaction } from "../../../lib/paystack"
import { NextResponse } from "next/server"
import { HTTP, apiError, upstreamStatus } from "../../../lib/api-errors"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const reference = searchParams.get("reference")
  if (!reference) {
    return apiError("Missing reference", HTTP.BAD_REQUEST)
  }

  // Asking Paystack is an upstream call. If it's unreachable or rate-limited,
  // say so with 502/503/429 — a 500 would suggest the payment itself broke.
  let result: Awaited<ReturnType<typeof paystackVerifyTransaction>>
  try {
    result = await paystackVerifyTransaction(reference)
  } catch (err) {
    console.error("[payments/verify] Paystack lookup failed:", err)
    return NextResponse.json(
      { success: false, error: "Verification failed" },
      { status: upstreamStatus(err) },
    )
  }

  if (result.status !== "success") {
    return NextResponse.json({ success: false, status: "failed" })
  }

  try {
    const newlyCompleted = await markUploadPaymentCompletedByReference(reference)
    await notifyPaymentIfNew(reference, newlyCompleted)
  } catch (err) {
    // Paystack confirmed the payment but we couldn't record it — that's our
    // problem to fix, so 500 is correct here.
    console.error("[payments/verify] Failed to record completed payment:", err)
    return NextResponse.json(
      { success: false, error: "Verification failed" },
      { status: HTTP.INTERNAL_SERVER_ERROR },
    )
  }

  return NextResponse.json({ success: true, status: "success" })
}

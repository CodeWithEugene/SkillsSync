import { markUploadPaymentCompletedByReference } from "../../../lib/db"
import { notifyPaymentIfNew } from "../../../lib/email/events"
import { paystackVerifyWebhookSignature } from "../../../lib/paystack"
import { NextResponse } from "next/server"
import { HTTP, apiError } from "../../../lib/api-errors"

export async function POST(request: Request) {
  try {
    const rawBody = await request.text()
    const signature = request.headers.get("x-paystack-signature") ?? ""

    if (!paystackVerifyWebhookSignature(rawBody, signature)) {
      return apiError("Invalid signature", HTTP.UNAUTHORIZED)
    }

    // A signed-but-unparseable body will never become parseable, so answer 400.
    // Returning 500 here would make Paystack retry the same broken payload.
    let payload: { event?: string; data?: { reference?: string } }
    try {
      payload = JSON.parse(rawBody) as { event?: string; data?: { reference?: string } }
    } catch {
      console.error("[payments/webhook] Unparseable payload")
      return apiError("Malformed webhook payload", HTTP.BAD_REQUEST)
    }

    if (payload.event !== "charge.success") {
      return NextResponse.json({ received: true })
    }
    const reference = payload.data?.reference
    if (!reference) {
      return NextResponse.json({ received: true })
    }

    const newlyCompleted = await markUploadPaymentCompletedByReference(reference)
    await notifyPaymentIfNew(reference, newlyCompleted)
    return NextResponse.json({ received: true })
  } catch (err) {
    // Deliberately 500: our database write failed, so Paystack *should* retry.
    console.error("[payments/webhook]", err)
    return apiError("Webhook error", HTTP.INTERNAL_SERVER_ERROR)
  }
}

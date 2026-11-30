import { createClient } from "../../../lib/supabase/server"
import { createUploadPayment } from "../../../lib/db"
import {
  getPaystackAmount,
  getPaystackCurrency,
  paystackChargeMobileMoney,
} from "../../../lib/paystack"
import { NextResponse } from "next/server"
import { HTTP, apiError, readJsonBody } from "../../../lib/api-errors"

/**
 * Direct M-PESA STK push — no Paystack hosted page.
 * The user enters their phone in our modal once; Paystack sends the prompt
 * to their phone immediately; they approve with their PIN.
 * The frontend polls /api/payments/status/<reference> until it settles.
 */
export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const parsed = await readJsonBody<{ phone?: string }>(request)
    if (!parsed.ok) return parsed.response

    const phoneRaw = parsed.data?.phone
    if (!phoneRaw || typeof phoneRaw !== "string" || phoneRaw.trim().length < 8) {
      return apiError("A valid M-PESA phone number is required.", HTTP.BAD_REQUEST)
    }

    const email = (user.email ?? "").trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return apiError(
        "Your account needs a valid email. Add one in account settings.",
        HTTP.BAD_REQUEST,
      )
    }

    const reference = `up_${user.id.slice(0, 8)}_${Date.now()}`

    // These throw when PAYSTACK_SECRET_KEY isn't configured. That's a
    // deployment problem, so 503 ("we can't serve this right now") is honest —
    // and it stops us creating a payment row we can never charge against.
    let amount: number
    let currency: string
    try {
      amount = getPaystackAmount()
      currency = getPaystackCurrency()
    } catch (configError) {
      console.error("[payments/initiate] Paystack not configured:", configError)
      return apiError(
        "Payments are temporarily unavailable. Please try again later.",
        HTTP.SERVICE_UNAVAILABLE,
      )
    }

    await createUploadPayment(user.id, reference, amount)

    let charge
    try {
      charge = await paystackChargeMobileMoney({
        email,
        amount,
        currency,
        reference,
        phone: phoneRaw.trim(),
        metadata: { user_id: user.id },
      })
    } catch (err) {
      console.error("[payments/initiate] charge error:", err)
      const message =
        err instanceof Error ? err.message : "Couldn't reach Paystack"
      return apiError(message, HTTP.BAD_GATEWAY)
    }

    // Charge.status is 'pay_offline' | 'send_pin' | 'pending' | 'success' | 'failed' …
    // For M-PESA Kenya the typical first state is 'pay_offline' meaning the STK
    // push went out and we wait for the user to confirm on their phone.
    return NextResponse.json({
      reference: charge.reference,
      status: charge.status,
      message:
        charge.display_text ??
        "Approve the M-PESA prompt on your phone to complete payment.",
    })
  } catch (err) {
    // Log the detail; don't hand raw internal messages to the browser.
    console.error("[payments/initiate]", err)
    return apiError("Failed to initiate payment", HTTP.INTERNAL_SERVER_ERROR)
  }
}

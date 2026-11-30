import { createClient } from "../../../lib/supabase/server"
import { hasUnconsumedUploadCredit } from "../../../lib/db"
import { NextResponse } from "next/server"
import { HTTP, apiError } from "../../../lib/api-errors"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const hasCredit = await hasUnconsumedUploadCredit(user.id)
    return NextResponse.json({ hasCredit })
  } catch (err) {
    console.error("[payments/credits]", err)
    return apiError("Failed to check credits", HTTP.INTERNAL_SERVER_ERROR)
  }
}

import { createClient } from "../../lib/supabase/server"
import { getDocuments } from "../../lib/db"
import { NextResponse } from "next/server"
import { HTTP, apiError } from "../../lib/api-errors"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const documents = await getDocuments(user.id)
    return NextResponse.json(documents)
  } catch (error) {
    console.error("[v0] Error fetching documents:", error)
    return apiError("Failed to fetch documents", HTTP.INTERNAL_SERVER_ERROR)
  }
}

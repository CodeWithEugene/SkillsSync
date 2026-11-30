import { createClient } from "../../lib/supabase/server"
import { getSkillHistory } from "../../lib/db"
import { NextResponse } from "next/server"
import { HTTP, apiError } from "../../lib/api-errors"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return apiError("Unauthorized", HTTP.UNAUTHORIZED)

    const history = await getSkillHistory(user.id)
    return NextResponse.json(history)
  } catch (error) {
    console.error("[skillsync] Error fetching skill history:", error)
    return apiError("Failed to fetch skill history", HTTP.INTERNAL_SERVER_ERROR)
  }
}

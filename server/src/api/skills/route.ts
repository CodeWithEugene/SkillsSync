import { createClient } from "../../lib/supabase/server"
import { getExtractedSkills } from "../../lib/db"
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

    const skills = await getExtractedSkills(user.id)
    return NextResponse.json(skills)
  } catch (error) {
    console.error("[v0] Error fetching skills:", error)
    return apiError("Failed to fetch skills", HTTP.INTERNAL_SERVER_ERROR)
  }
}

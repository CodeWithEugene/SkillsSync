import { NextResponse } from "next/server"
import { HTTP, apiError } from "../../../../lib/api-errors"
import { getCurrentUser } from "../../../../lib/supabase-auth"
import { getOccupationByCode, getRequiredSkillsForOccupation } from "../../../../lib/onet"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ soc: string }> },
) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorized", HTTP.UNAUTHORIZED)

  const { soc } = await params
  if (!/^[0-9]{2}-[0-9]{4}\.[0-9]{2}$/.test(soc)) {
    return apiError("Invalid SOC code", HTTP.BAD_REQUEST)
  }

  try {
    const [occupation, skills] = await Promise.all([
      getOccupationByCode(soc),
      getRequiredSkillsForOccupation(soc),
    ])
    if (!occupation) {
      return apiError("Occupation not found", HTTP.NOT_FOUND)
    }
    return NextResponse.json({ occupation, skills })
  } catch (error) {
    console.error("[onet/required-skills]", error)
    return apiError("Failed to load required skills", HTTP.INTERNAL_SERVER_ERROR)
  }
}

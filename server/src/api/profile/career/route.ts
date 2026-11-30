import { NextResponse } from "next/server"
import { getCurrentUser } from "../../../lib/supabase-auth"
import { getOccupationByCode, type OnetOccupation } from "../../../lib/onet"
import { updateUserGoal, getUserGoal } from "../../../lib/db"
import { HTTP, SOC_CODE_RE, apiError, readJsonBody } from "../../../lib/api-errors"

export async function PATCH(request: Request) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorized", HTTP.UNAUTHORIZED)

  const parsed = await readJsonBody<{ socCode?: string }>(request)
  if (!parsed.ok) return parsed.response

  const socCode = parsed.data?.socCode?.trim()
  if (!socCode || !SOC_CODE_RE.test(socCode)) {
    return apiError("Valid socCode is required", HTTP.BAD_REQUEST)
  }

  try {
    const occupation: OnetOccupation | null = await getOccupationByCode(socCode)
    if (!occupation) {
      return apiError("Unknown occupation", HTTP.NOT_FOUND)
    }

    // Ensure the user has a goal row to update; create a stub if not.
    const existing = await getUserGoal(user.id)
    if (!existing) {
      const { createUserGoal } = await import("../../../lib/db")
      await createUserGoal(user.id, {
        careerGoal: occupation.title,
        socCode: occupation.socCode,
        socTitle: occupation.title,
      })
    } else {
      await updateUserGoal(user.id, {
        careerGoal: occupation.title,
        socCode: occupation.socCode,
        socTitle: occupation.title,
      })
    }

    const { notifyUser } = await import("../../../lib/email/events")
    notifyUser("career_updated", user, { career: occupation.title })

    return NextResponse.json({
      socCode: occupation.socCode,
      socTitle: occupation.title,
      description: occupation.description,
    })
  } catch (error) {
    // Without this, a failed lookup or write escapes the handler and Next.js
    // returns an HTML error page instead of our JSON error shape.
    console.error("[profile/career] Update failed:", error)
    return apiError(
      "Couldn't update your career goal. Please try again.",
      HTTP.INTERNAL_SERVER_ERROR,
    )
  }
}

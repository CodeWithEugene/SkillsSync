import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createUserGoal } from "@/lib/db"
import {
  HTTP,
  SOC_CODE_RE,
  apiError,
  isUniqueViolation,
  readJsonBody,
} from "@/lib/api-errors"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const parsed = await readJsonBody<{
      careerGoal?: string
      socCode?: string
      socTitle?: string
      educationLevel?: string
      currentStudy?: string
      studyYear?: string
      topPriority?: string
      courses?: string
    }>(request)
    if (!parsed.ok) return parsed.response

    const {
      careerGoal,
      socCode,
      socTitle,
      educationLevel,
      currentStudy,
      studyYear,
      topPriority,
      courses,
    } = parsed.data

    if (!careerGoal?.trim()) {
      return apiError("A career goal is required to finish onboarding.", HTTP.BAD_REQUEST)
    }

    // If a SOC code is supplied it must be well-formed, or the guidance lookups
    // that depend on it will fail later with a confusing error.
    if (socCode && !SOC_CODE_RE.test(socCode.trim())) {
      return apiError("That career code isn't valid.", HTTP.BAD_REQUEST)
    }

    const userGoal = await createUserGoal(user.id, {
      careerGoal,
      socCode: socCode || null,
      socTitle: socTitle || null,
      educationLevel,
      currentStudy,
      studyYear,
      topPriority,
      courses,
    })

    return NextResponse.json(userGoal, { status: 201 })
  } catch (error) {
    // user_goals has UNIQUE(user_id): submitting onboarding twice is a conflict
    // with existing state, not a server fault.
    if (isUniqueViolation(error)) {
      return apiError(
        "You've already completed onboarding. Edit your answers on the Goals page.",
        HTTP.CONFLICT,
      )
    }
    console.error("Error saving user goals:", error)
    return apiError("Failed to save goals", HTTP.INTERNAL_SERVER_ERROR)
  }
}

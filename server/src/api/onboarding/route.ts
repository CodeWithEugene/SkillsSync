import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "../../lib/supabase/server"
import { createUserGoal, getUserGoal, updateUserGoal } from "../../lib/db"
import { HTTP, apiError, isUniqueViolation, readJsonBody } from "../../lib/api-errors"
import { onboardingSchema } from "../../lib/validations"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const parsed = await readJsonBody<unknown>(request)
    if (!parsed.ok) return parsed.response

    const validation = onboardingSchema.safeParse(parsed.data)
    if (!validation.success) {
      const issue = validation.error.issues[0]
      return apiError(issue?.message || "Invalid onboarding payload.", HTTP.BAD_REQUEST)
    }

    const payload = validation.data
    const existingGoal = await getUserGoal(user.id)

    const goalPayload = {
      careerGoal: payload.careerGoal,
      socCode: payload.socCode ?? null,
      socTitle: payload.socTitle ?? null,
      educationLevel: payload.educationLevel,
      currentStudy: payload.currentStudy,
      studyYear: payload.studyYear,
      topPriority: payload.topPriority,
      courses: payload.courses,
    }

    const userGoal = existingGoal
      ? await updateUserGoal(user.id, {
          ...goalPayload,
          onboardingCompleted: true,
        })
      : await createUserGoal(user.id, goalPayload)

    const { notifyUser } = await import("../../lib/email/events")
    notifyUser("onboarding", user, {
      career: userGoal.socTitle ?? userGoal.careerGoal ?? payload.careerGoal,
    })

    return NextResponse.json(userGoal, { status: existingGoal ? 200 : 201 })
  } catch (error) {
    if (isUniqueViolation(error)) {
      return apiError(
        "You've already completed onboarding. Edit your answers on You.",
        HTTP.CONFLICT,
      )
    }
    console.error("Error saving user goals:", error)
    return apiError("Failed to save goals", HTTP.INTERNAL_SERVER_ERROR)
  }
}

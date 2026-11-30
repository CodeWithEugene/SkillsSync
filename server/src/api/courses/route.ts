import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "../../lib/supabase-auth"
import { getCourses, createCourse } from "../../lib/db"
import { HTTP, apiError, isCheckViolation, readJsonBody } from "../../lib/api-errors"

const VALID_STATUSES = ["planned", "enrolled", "completed"] as const

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorised", HTTP.UNAUTHORIZED)

  try {
    const courses = await getCourses(user.id)
    return NextResponse.json({ courses })
  } catch (error) {
    console.error("[courses] List error:", error)
    return apiError("Failed to load courses", HTTP.INTERNAL_SERVER_ERROR)
  }
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorised", HTTP.UNAUTHORIZED)

  const parsed = await readJsonBody<{
    name?: string
    provider?: string
    url?: string
    status?: (typeof VALID_STATUSES)[number]
    skillTags?: string[]
    notes?: string
  }>(req)
  if (!parsed.ok) return parsed.response

  const { name, provider, url, status, skillTags, notes } = parsed.data

  if (!name?.trim()) return apiError("Course name is required", HTTP.BAD_REQUEST)

  // Mirrors the DB CHECK constraint, so an invalid status is a 400 up front
  // rather than a 500 raised deep in Postgres.
  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    return apiError(
      `Course status must be one of: ${VALID_STATUSES.join(", ")}.`,
      HTTP.BAD_REQUEST,
    )
  }

  if (skillTags !== undefined && !Array.isArray(skillTags)) {
    return apiError("Skill tags must be a list.", HTTP.BAD_REQUEST)
  }

  try {
    const course = await createCourse(user.id, {
      name: name.trim(),
      provider,
      url,
      status,
      skillTags,
      notes,
    })
    const { notifyUser } = await import("../../lib/email/events")
    notifyUser("course_added", user, { courseName: course.name })
    return NextResponse.json({ course }, { status: 201 })
  } catch (error) {
    if (isCheckViolation(error)) {
      return apiError("One of those course values isn't allowed.", HTTP.BAD_REQUEST)
    }
    console.error("[courses] Create error:", error)
    return apiError("Failed to create course", HTTP.INTERNAL_SERVER_ERROR)
  }
}

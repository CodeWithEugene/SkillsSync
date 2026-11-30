import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "../../../lib/supabase-auth"
import { updateCourse, deleteCourse } from "../../../lib/db"
import {
  HTTP,
  apiError,
  isCheckViolation,
  isInvalidInputError,
  isNoRowsError,
  isUuid,
  readJsonBody,
} from "../../../lib/api-errors"

const VALID_STATUSES = ["planned", "enrolled", "completed"] as const
const UPDATABLE_FIELDS = ["name", "provider", "url", "status", "skillTags", "notes"] as const

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorised", HTTP.UNAUTHORIZED)

  const { id } = await params
  if (!isUuid(id)) {
    return apiError("That course ID isn't valid.", HTTP.BAD_REQUEST)
  }

  const parsed = await readJsonBody<Record<string, unknown>>(req)
  if (!parsed.ok) return parsed.response
  const body = parsed.data

  // Nothing to change is a bad request, not a server error.
  const hasUpdate = UPDATABLE_FIELDS.some((field) => body[field] !== undefined)
  if (!hasUpdate) {
    return apiError("No course fields to update were provided.", HTTP.BAD_REQUEST)
  }

  // The DB has a CHECK constraint on status; catch it here so the caller gets a
  // 400 that names the allowed values instead of an opaque 500.
  if (
    body.status !== undefined &&
    !VALID_STATUSES.includes(body.status as (typeof VALID_STATUSES)[number])
  ) {
    return apiError(
      `Course status must be one of: ${VALID_STATUSES.join(", ")}.`,
      HTTP.BAD_REQUEST,
    )
  }

  if (body.name !== undefined && !String(body.name).trim()) {
    return apiError("Course name can't be empty.", HTTP.BAD_REQUEST)
  }

  try {
    const course = await updateCourse(id, user.id, body)
    if (body.status === "completed") {
      const { notifyUser } = await import("../../../lib/email/events")
      notifyUser("course_completed", user, { courseName: course.name })
    }
    return NextResponse.json({ course })
  } catch (error) {
    // `updateCourse` uses `.single()`, so a course that doesn't exist (or isn't
    // ours) comes back as "no rows returned" — that's a 404, not a 500.
    if (isNoRowsError(error)) {
      return apiError("That course no longer exists, or it isn't yours.", HTTP.NOT_FOUND)
    }
    if (isCheckViolation(error)) {
      return apiError("One of those course values isn't allowed.", HTTP.BAD_REQUEST)
    }
    if (isInvalidInputError(error)) {
      return apiError("That course ID isn't valid.", HTTP.BAD_REQUEST)
    }
    console.error("[courses] Update error:", error)
    return apiError("Failed to update course", HTTP.INTERNAL_SERVER_ERROR)
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorised", HTTP.UNAUTHORIZED)

  const { id } = await params
  if (!isUuid(id)) {
    return apiError("That course ID isn't valid.", HTTP.BAD_REQUEST)
  }

  try {
    const deleted = await deleteCourse(id, user.id)
    if (!deleted) {
      return apiError("That course no longer exists, or it isn't yours.", HTTP.NOT_FOUND)
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    if (isInvalidInputError(error)) {
      return apiError("That course ID isn't valid.", HTTP.BAD_REQUEST)
    }
    console.error("[courses] Delete error:", error)
    return apiError("Failed to delete course", HTTP.INTERNAL_SERVER_ERROR)
  }
}

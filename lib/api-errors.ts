import { NextResponse, type NextRequest } from "next/server"

export const HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const

export function apiError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status })
}

export async function readJsonBody<T>(request: NextRequest): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  try {
    const data = await request.json()
    return { ok: true, data: data as T }
  } catch {
    return { ok: false, response: apiError("Invalid JSON payload.", HTTP.BAD_REQUEST) }
  }
}

export function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false
  const code = (error as { code?: unknown }).code
  return code === "23505" || code === "23503" || code === "PGRST116"
}

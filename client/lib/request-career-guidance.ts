import type { CareerGuidance } from "@server/lib/db"

/** Generate (or refresh) readiness vs the user's target career. Safe to call more than once. */
export async function requestCareerGuidance(): Promise<CareerGuidance | null> {
  try {
    const res = await fetch("/api/career-guidance", { method: "POST" })
    if (!res.ok) return null
    return (await res.json()) as CareerGuidance
  } catch {
    return null
  }
}

import { NextResponse, type NextRequest } from "next/server"
import { HTTP, apiError } from "../../../lib/api-errors"
import { getCurrentUser } from "../../../lib/supabase-auth"
import { searchOccupations } from "../../../lib/onet"

export async function GET(request: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorized", HTTP.UNAUTHORIZED)

  const q = request.nextUrl.searchParams.get("q")?.trim() ?? ""
  if (q.length < 2) return NextResponse.json({ careers: [] })

  try {
    const careers = await searchOccupations(q, 10)
    return NextResponse.json({ careers })
  } catch (error) {
    console.error("[onet/careers]", error)
    return apiError("Failed to search careers", HTTP.INTERNAL_SERVER_ERROR)
  }
}

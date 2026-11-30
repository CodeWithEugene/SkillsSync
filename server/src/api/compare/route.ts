import { NextRequest, NextResponse } from "next/server"
import { getCurrentUser } from "../../lib/supabase-auth"
import { getExtractedSkills } from "../../lib/db"
import { generateText } from "../../lib/openai"
import { HTTP, apiError, readJsonBody, upstreamStatus } from "../../lib/api-errors"

export async function POST(req: NextRequest) {
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorised", HTTP.UNAUTHORIZED)

  const parsed = await readJsonBody<{ jobDescription?: string }>(req)
  if (!parsed.ok) return parsed.response

  const jobDescription: string = parsed.data.jobDescription?.trim() ?? ""

  if (!jobDescription || jobDescription.length < 20) {
    return apiError(
      "Please provide a job description (at least 20 characters)",
      HTTP.BAD_REQUEST,
    )
  }

  let skills
  try {
    skills = await getExtractedSkills(user.id)
  } catch (error) {
    console.error("[compare] Failed to load skills:", error)
    return apiError("Couldn't load your skills. Please try again.", HTTP.INTERNAL_SERVER_ERROR)
  }

  if (skills.length === 0) {
    // The request is well-formed; the account just isn't ready for it yet.
    // 409 says "conflicts with current state", which is what this is.
    return apiError(
      "No skills found. Upload a document first to extract your skills.",
      HTTP.CONFLICT,
    )
  }

  const skillList = skills.map((s) => `${s.skillName} (${s.skillType})`).join(", ")

  const prompt = `You are a career advisor analysing how well a candidate's skills match a job description.

Candidate's skills: ${skillList}

Job Description:
${jobDescription.slice(0, 4000)}

Analyse the match and respond with a JSON object exactly like this (no markdown, no extra text):
{
  "matchScore": <integer 0-100>,
  "matchedSkills": [<list of skills from candidate's list that are relevant to this job>],
  "missingSkills": [<important skills mentioned in the job description that the candidate lacks>],
  "verdict": "<2-3 sentence summary of how well the candidate fits, what's strong, and what to improve>"
}`

  // Split the two failure modes: reaching the model vs. understanding its reply.
  // Both are upstream problems, but they warrant different codes (429/503 vs 502).
  let raw: string
  try {
    raw = await generateText(prompt)
  } catch (error) {
    console.error("[compare] AI request failed:", error)
    return apiError("AI analysis failed. Please try again.", upstreamStatus(error))
  }

  try {
    const result = JSON.parse(raw)
    const matchScore = Math.min(100, Math.max(0, Number(result.matchScore) || 0))
    const verdict = typeof result.verdict === "string" ? result.verdict : ""

    const { notifyUser } = await import("../../lib/email/events")
    notifyUser("job_match", user, { score: matchScore, verdict })

    return NextResponse.json({
      matchScore,
      matchedSkills: Array.isArray(result.matchedSkills) ? result.matchedSkills : [],
      missingSkills: Array.isArray(result.missingSkills) ? result.missingSkills : [],
      verdict,
    })
  } catch (error) {
    console.error("[compare] Unparseable AI response:", error)
    return apiError("AI analysis failed. Please try again.", HTTP.BAD_GATEWAY)
  }
}

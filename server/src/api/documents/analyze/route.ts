import { createClient } from "../../../lib/supabase/server"
import { updateDocumentStatus, createExtractedSkill, addSkillHistorySnapshot, getExtractedSkills } from "../../../lib/db"
import { generateText, generateTextFromMedia } from "../../../lib/openai"
import {
  SOFTWARE_ENGINEERING_FILENAME,
  SOFTWARE_ENGINEERING_INSIGHTS,
} from "../../../lib/software-engineering-insights"
import { NextResponse } from "next/server"
import { HTTP, apiError, isUuid, readJsonBody, upstreamStatus } from "../../../lib/api-errors"
import { COURSEWORK_BUCKET, storagePathFromLegacyUrl } from "../../../lib/coursework-storage"
import { notifyUser } from "../../../lib/email/events"
import { documentToAiInput } from "../../../lib/documents/read-for-ai"
import { MAX_DOCUMENT_BYTES } from "../../../lib/documents/types"

// Gemini inline-data limit is ~20 MB request size. Cap at 18 MB to leave headroom
// for headers + the prompt text.
const MAX_INLINE_BYTES = MAX_DOCUMENT_BYTES

export async function POST(request: Request) {
  try {
    const parsed = await readJsonBody<{ documentId?: string }>(request)
    if (!parsed.ok) return parsed.response
    const { documentId } = parsed.data

    if (!documentId) {
      return apiError("Document ID required", HTTP.BAD_REQUEST)
    }
    // Guard the uuid cast so a malformed id is a 400, not a Postgres-thrown 500.
    if (!isUuid(documentId)) {
      return apiError("That document ID isn't valid.", HTTP.BAD_REQUEST)
    }

    const supabase = await createClient()

    // Signed-out callers would otherwise be told "document not found" (RLS hides
    // every row from them), which is misleading — say 401 instead.
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const id = documentId
    const mailUser = user

    async function failDoc(name: string) {
      await updateDocumentStatus(id, "FAILED")
      notifyUser("analysis_failed", mailUser, { filename: name })
    }

    // Fetch document from database. RLS restricts this to the caller's own rows,
    // so somebody else's document correctly reads as "not found".
    const { data: document, error: docError } = await supabase
      .from("documents")
      .select("*")
      .eq("id", documentId)
      .single()

    if (docError || !document) {
      return apiError("Document not found", HTTP.NOT_FOUND)
    }

    const filename = (document.filename ?? (document as { file_name?: string }).file_name ?? "").trim()
    if (!filename) {
      await failDoc(filename || "your document")
      return NextResponse.json(
        { error: "Document has no filename", status: "FAILED" },
        { status: HTTP.BAD_REQUEST },
      )
    }

    // Option A: Predefined insights for software-engineering.docx
    const isSoftwareEngineering = filename.toLowerCase() === SOFTWARE_ENGINEERING_FILENAME.toLowerCase()
    if (isSoftwareEngineering) {
      for (const skill of SOFTWARE_ENGINEERING_INSIGHTS) {
        await createExtractedSkill(
          document.user_id,
          documentId,
          skill.skillName,
          skill.category,
          skill.confidenceScore,
          skill.evidenceText,
          skill.skillType,
        )
      }
      await updateDocumentStatus(documentId, "COMPLETED")
      const allSkills = await getExtractedSkills(document.user_id)
      const technical = allSkills.filter((s) => s.skillType === "technical").length
      const soft = allSkills.filter((s) => s.skillType === "soft").length
      const transferable = allSkills.filter((s) => s.skillType === "transferable").length
      const categoryCount: Record<string, number> = {}
      for (const s of allSkills) {
        if (s.category) categoryCount[s.category] = (categoryCount[s.category] ?? 0) + 1
      }
      const topCategories = Object.entries(categoryCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([cat]) => cat)
      await addSkillHistorySnapshot(document.user_id, documentId, {
        technical,
        soft,
        transferable,
        total: allSkills.length,
        topCategories,
      })
      notifyUser("analysis_complete", user, {
        filename,
        skillsCount: SOFTWARE_ENGINEERING_INSIGHTS.length,
      })
      return NextResponse.json({
        status: "COMPLETED",
        skillsCount: SOFTWARE_ENGINEERING_INSIGHTS.length,
        source: "predefined",
      })
    }

    // ── Standard AI extraction (PDF + plain-text/doc/docx) ─────────────────
    // The bucket is private, so read the object through the caller's session
    // rather than fetching a URL. Storage RLS confines this to their own folder.
    const storagePath =
      document.storage_path ?? storagePathFromLegacyUrl(document.file_url)

    if (!storagePath) {
      console.error("[skillsync] Document has no storage path:", documentId)
      await failDoc(filename || "your document")
      return apiError("This document's file is missing.", HTTP.NOT_FOUND)
    }

    // Downloading is an upstream call, so a failure here is 502 —
    // "we couldn't get your file back", not "our code is broken".
    let fileBlob: Blob
    try {
      const { data, error: downloadError } = await supabase.storage
        .from(COURSEWORK_BUCKET)
        .download(storagePath)

      if (downloadError || !data) {
        console.error("[skillsync] Storage download failed:", downloadError)
        await failDoc(filename || "your document")
        // "Object not found" means the stored file is gone; anything else is an
        // upstream problem.
        const missing = /not.?found/i.test(downloadError?.message ?? "")
        return apiError(
          "Failed to fetch document",
          missing ? HTTP.NOT_FOUND : HTTP.BAD_GATEWAY,
        )
      }
      fileBlob = data
    } catch (fetchError) {
      console.error("[skillsync] Storage fetch failed:", fetchError)
      await failDoc(filename || "your document")
      return apiError("Failed to fetch document", upstreamStatus(fetchError))
    }

    const baseInstructions = `Analyze this proof of learning and extract skills, technologies, and competencies the person has demonstrated. The file may be coursework, lecture notes, a marked assignment, a transcript, a degree or course certificate (including a photo), slides, a project write-up, or a spreadsheet of modules.

Return a JSON array with this structure:
[
  {
    "skillName": "skill name",
    "category": "specific category (e.g., Programming, Data Analysis, Communication, Leadership, Problem Solving)",
    "skillType": "technical | soft | transferable",
    "confidenceScore": 0.0-1.0,
    "evidenceText": "brief quote or summary from the document"
  }
]

Classification guide:
- "technical": programming languages, tools, frameworks, domain-specific knowledge, hard skills
- "soft": communication, teamwork, leadership, time management, emotional intelligence
- "transferable": critical thinking, problem solving, research, project management, adaptability

Only name skills the document actually supports. Return only a valid JSON array, no markdown.`

    const systemInstruction =
      "You are a skill extraction assistant. Extract and classify skills from learning evidence (coursework, certificates, transcripts, slides, photos of those) and return them as JSON."

    let responseText: string

    try {
      const buffer = Buffer.from(await fileBlob.arrayBuffer())
      if (buffer.byteLength > MAX_INLINE_BYTES) {
        await failDoc(filename || "your document")
        return NextResponse.json(
          {
            error: `That file is too large (${(buffer.byteLength / 1024 / 1024).toFixed(1)} MB). Max 18 MB.`,
            status: "FAILED",
          },
          { status: HTTP.PAYLOAD_TOO_LARGE },
        )
      }
      const input = await documentToAiInput(filename, buffer)
      if (input.kind === "media") {
        responseText = await generateTextFromMedia(
          baseInstructions,
          { mimeType: input.mimeType, base64: input.base64 },
          systemInstruction,
        )
      } else {
        responseText = await generateText(
          `${baseInstructions}\n\nDocument content:\n${input.text}`,
          systemInstruction,
        )
      }
    } catch (aiError) {
      const msg = aiError instanceof Error ? aiError.message : ""
      if (msg.includes("couldn't read enough")) {
        await failDoc(filename || "your document")
        return apiError(msg, HTTP.BAD_REQUEST)
      }
      // Gemini being rate-limited, unconfigured or unreachable is not our bug:
      // 429 / 503 / 502 as appropriate, so the client knows retrying may work.
      console.error("[skillsync] AI request failed:", aiError)
      await failDoc(filename || "your document")
      return apiError(
        "The skill extraction service is unavailable right now. Please try again shortly.",
        upstreamStatus(aiError),
      )
    }

    if (!responseText) {
      await failDoc(filename || "your document")
      return apiError("No response from AI", HTTP.BAD_GATEWAY)
    }

    // Parse the JSON response
    let skills: Array<{
      skillName: string
      category: string
      skillType: "technical" | "soft" | "transferable"
      confidenceScore: number
      evidenceText: string
    }>

    try {
      skills = JSON.parse(responseText)
    } catch (parseError) {
      console.error("[skillsync] Failed to parse AI response:", parseError)
      await failDoc(filename || "your document")
      // The upstream model answered with something we can't use → 502.
      return apiError("Failed to parse AI response", HTTP.BAD_GATEWAY)
    }

    // A well-formed JSON reply that isn't the array we asked for is still an
    // unusable upstream response — catch it before the loop below.
    if (!Array.isArray(skills)) {
      console.error("[skillsync] AI response was not an array:", responseText.slice(0, 200))
      await failDoc(filename || "your document")
      return apiError("Failed to parse AI response", HTTP.BAD_GATEWAY)
    }

    // Store extracted skills in database
    for (const skill of skills) {
      await createExtractedSkill(
        document.user_id,
        documentId,
        skill.skillName,
        skill.category,
        skill.confidenceScore,
        skill.evidenceText,
        skill.skillType ?? "technical",
      )
    }

    // Update document status to COMPLETED
    await updateDocumentStatus(documentId, "COMPLETED")

    // Record skill history snapshot for timeline
    const allSkills = await getExtractedSkills(document.user_id)
    const technical = allSkills.filter((s) => s.skillType === "technical").length
    const soft = allSkills.filter((s) => s.skillType === "soft").length
    const transferable = allSkills.filter((s) => s.skillType === "transferable").length

    const categoryCount: Record<string, number> = {}
    for (const s of allSkills) {
      if (s.category) categoryCount[s.category] = (categoryCount[s.category] ?? 0) + 1
    }
    const topCategories = Object.entries(categoryCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([cat]) => cat)

    await addSkillHistorySnapshot(document.user_id, documentId, {
      technical,
      soft,
      transferable,
      total: allSkills.length,
      topCategories,
    })

    notifyUser("analysis_complete", user, {
      filename,
      skillsCount: skills.length,
    })

    return NextResponse.json({ status: "COMPLETED", skillsCount: skills.length })
  } catch (error) {
    console.error("[skillsync] Error analyzing document:", error)
    return apiError("Failed to analyze document", HTTP.INTERNAL_SERVER_ERROR)
  }
}

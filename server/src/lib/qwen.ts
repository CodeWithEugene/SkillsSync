import OpenAI from "openai"

const client = new OpenAI({
  apiKey: process.env.QWEN_API_KEY,
  baseURL: process.env.QWEN_BASE_URL || "https://api-inference.modelscope.ai/v1",
})

// Model to use — override via QWEN_MODEL env var.
export const QWEN_MODEL = process.env.QWEN_MODEL || "Qwen-Ambassador/Qwen3.8-Max"

function stripFences(text: string): string {
  return text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim()
}

/**
 * Generate text from a prompt using Qwen (via ModelScope's OpenAI-compatible endpoint).
 * Strips markdown code fences from the response.
 */
export async function generateText(prompt: string, systemInstruction?: string): Promise<string> {
  const completion = await client.chat.completions.create({
    model: QWEN_MODEL,
    messages: [
      ...(systemInstruction ? [{ role: "system" as const, content: systemInstruction }] : []),
      { role: "user", content: prompt },
    ],
  })
  return stripFences(completion.choices[0]?.message?.content ?? "")
}

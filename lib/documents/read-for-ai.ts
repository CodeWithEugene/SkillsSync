import { extractReadableText } from "./extract-text"
import { classifyDocument, mimeForExtension, type DocumentKind } from "./types"

const TEXT_LIMIT = 20_000

export type DocumentAiInput =
  | { kind: "media"; mimeType: string; base64: string }
  | { kind: "text"; text: string }

export async function documentToAiInput(
  filename: string,
  buffer: Buffer,
): Promise<DocumentAiInput> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? ""
  const kind: DocumentKind | null = classifyDocument(ext)
  if (!kind) throw new Error("Unsupported file type")

  if (kind === "pdf" || kind === "image") {
    return {
      kind: "media",
      mimeType: mimeForExtension(ext),
      base64: buffer.toString("base64"),
    }
  }

  const extracted =
    kind === "office-xml" || kind === "text" || kind === "legacy-office"
      ? await extractReadableText(ext, buffer)
      : ""
  const text = extracted.slice(0, TEXT_LIMIT)
  if (text.length < 40) {
    throw new Error(
      "We couldn't read enough text from that file. Try a PDF, a photo of the pages, or export to PDF.",
    )
  }
  return { kind: "text", text }
}

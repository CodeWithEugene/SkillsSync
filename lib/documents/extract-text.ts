import JSZip from "jszip"

function xmlToText(xml: string) {
  return xml
    .replace(/<w:tab\/>/g, "\t")
    .replace(/<(w:p|a:p|text:p|office:p)[^>]*>/g, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[^\S\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

async function zipXmlText(buffer: Buffer, paths: string[]) {
  const zip = await JSZip.loadAsync(buffer)
  const chunks: string[] = []
  for (const path of paths) {
    const file = zip.file(path)
    if (!file) continue
    chunks.push(xmlToText(await file.async("string")))
  }
  return chunks.filter(Boolean).join("\n")
}

async function zipGlobText(buffer: Buffer, test: (name: string) => boolean) {
  const zip = await JSZip.loadAsync(buffer)
  const names = Object.keys(zip.files)
    .filter((name) => !zip.files[name]?.dir && test(name))
    .sort()
  const chunks: string[] = []
  for (const name of names) {
    const file = zip.file(name)
    if (!file) continue
    chunks.push(xmlToText(await file.async("string")))
  }
  return chunks.filter(Boolean).join("\n")
}

function stripRtf(raw: string) {
  return raw
    .replace(/\\'[0-9a-fA-F]{2}/g, " ")
    .replace(/\\[a-z]+-?\d* ?/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function stripHtml(raw: string) {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

/** Pull readable text from OOXML / ODF / HTML / RTF. Empty string = nothing useful. */
export async function extractReadableText(ext: string, buffer: Buffer): Promise<string> {
  if (ext === "docx") return zipXmlText(buffer, ["word/document.xml"])
  if (ext === "pptx") {
    return zipGlobText(buffer, (name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
  }
  if (ext === "xlsx") {
    const shared = await zipXmlText(buffer, ["xl/sharedStrings.xml"])
    const sheets = await zipGlobText(buffer, (name) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(name))
    return [shared, sheets].filter(Boolean).join("\n")
  }
  if (ext === "odt" || ext === "odp" || ext === "ods") {
    return zipXmlText(buffer, ["content.xml"])
  }

  const raw = buffer.toString("utf8")
  if (ext === "html" || ext === "htm") return stripHtml(raw)
  if (ext === "rtf") return stripRtf(raw)
  if (ext === "txt" || ext === "md" || ext === "csv") return raw.trim()

  // .doc / .ppt / .xls — best-effort; binary OLE often yields little.
  const cleaned = raw.replace(/\u0000/g, " ").replace(/[^\x09\x0a\x0d\x20-\x7e\u00a0-\uffff]/g, " ")
  return cleaned.replace(/\s+/g, " ").trim()
}

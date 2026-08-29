/** Proof we can extract skills from. Shared by the dropzone and the upload API. */

export const DOCUMENT_EXTENSIONS = [
  "pdf",
  "txt",
  "md",
  "csv",
  "rtf",
  "html",
  "htm",
  "doc",
  "docx",
  "odt",
  "ppt",
  "pptx",
  "odp",
  "xls",
  "xlsx",
  "ods",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "heic",
  "heif",
] as const

export type DocumentExtension = (typeof DOCUMENT_EXTENSIONS)[number]

export const DOCUMENT_ACCEPT_LABEL =
  "PDF, Word, PowerPoint, Excel, images, text, HTML, RTF, OpenDocument"

export const MAX_DOCUMENT_BYTES = 18 * 1024 * 1024

const IMAGE_EXTS = new Set(["png", "jpg", "jpeg", "webp", "gif", "heic", "heif"])
const OFFICE_XML_EXTS = new Set(["docx", "pptx", "xlsx", "odt", "odp", "ods"])
const TEXT_EXTS = new Set(["txt", "md", "csv", "rtf", "html", "htm"])
const LEGACY_OFFICE_EXTS = new Set(["doc", "ppt", "xls"])

export type DocumentKind = "pdf" | "image" | "office-xml" | "text" | "legacy-office"

export function extensionOf(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? ""
}

export function isAllowedExtension(ext: string): ext is DocumentExtension {
  return (DOCUMENT_EXTENSIONS as readonly string[]).includes(ext)
}

export function classifyDocument(ext: string): DocumentKind | null {
  if (!isAllowedExtension(ext)) return null
  if (ext === "pdf") return "pdf"
  if (IMAGE_EXTS.has(ext)) return "image"
  if (OFFICE_XML_EXTS.has(ext)) return "office-xml"
  if (TEXT_EXTS.has(ext)) return "text"
  if (LEGACY_OFFICE_EXTS.has(ext)) return "legacy-office"
  return null
}

export function mimeForExtension(ext: string): string {
  switch (ext) {
    case "pdf":
      return "application/pdf"
    case "png":
      return "image/png"
    case "jpg":
    case "jpeg":
      return "image/jpeg"
    case "webp":
      return "image/webp"
    case "gif":
      return "image/gif"
    case "heic":
      return "image/heic"
    case "heif":
      return "image/heif"
    case "txt":
    case "md":
      return "text/plain"
    case "csv":
      return "text/csv"
    case "html":
    case "htm":
      return "text/html"
    case "rtf":
      return "application/rtf"
    case "docx":
      return "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    case "doc":
      return "application/msword"
    case "pptx":
      return "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    case "ppt":
      return "application/vnd.ms-powerpoint"
    case "xlsx":
      return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    case "xls":
      return "application/vnd.ms-excel"
    case "odt":
      return "application/vnd.oasis.opendocument.text"
    case "odp":
      return "application/vnd.oasis.opendocument.presentation"
    case "ods":
      return "application/vnd.oasis.opendocument.spreadsheet"
    default:
      return "application/octet-stream"
  }
}

/** react-dropzone `accept` map. */
export function dropzoneAccept(): Record<string, string[]> {
  const map: Record<string, string[]> = {}
  for (const ext of DOCUMENT_EXTENSIONS) {
    const mime = mimeForExtension(ext)
    if (!map[mime]) map[mime] = []
    map[mime].push(`.${ext}`)
  }
  return map
}

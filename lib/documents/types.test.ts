import { describe, expect, it } from "vitest"
import { classifyDocument, isAllowedExtension, mimeForExtension } from "./types"

describe("document types", () => {
  it("accepts course material, certificates, and slides", () => {
    expect(isAllowedExtension("pdf")).toBe(true)
    expect(isAllowedExtension("pptx")).toBe(true)
    expect(isAllowedExtension("png")).toBe(true)
    expect(isAllowedExtension("heic")).toBe(true)
    expect(isAllowedExtension("exe")).toBe(false)
  })

  it("classifies extraction paths", () => {
    expect(classifyDocument("pdf")).toBe("pdf")
    expect(classifyDocument("jpeg")).toBe("image")
    expect(classifyDocument("docx")).toBe("office-xml")
    expect(classifyDocument("txt")).toBe("text")
    expect(classifyDocument("doc")).toBe("legacy-office")
  })

  it("maps image extensions to Gemini mime types", () => {
    expect(mimeForExtension("png")).toBe("image/png")
    expect(mimeForExtension("heic")).toBe("image/heic")
  })
})

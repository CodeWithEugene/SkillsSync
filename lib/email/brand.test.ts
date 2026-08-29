import { afterEach, describe, expect, it, vi } from "vitest"

describe("appUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("ignores a vercel.app alias and uses the live site", async () => {
    vi.resetModules()
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://skillsyncglobal.vercel.app/")
    const { appUrl, EMAIL_SITE } = await import("./brand")
    expect(appUrl()).toBe(EMAIL_SITE)
  })

  it("keeps the canonical custom domain", async () => {
    vi.resetModules()
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://www.skillssync.xyz/")
    const { appUrl } = await import("./brand")
    expect(appUrl()).toBe("https://www.skillssync.xyz")
  })

  it("ignores localhost so email links still hit production", async () => {
    vi.resetModules()
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "http://localhost:3000")
    const { appUrl, EMAIL_SITE } = await import("./brand")
    expect(appUrl()).toBe(EMAIL_SITE)
  })
})

import { afterEach, describe, expect, it, vi } from "vitest"
import {
  clientIpFromHeaders,
  formatLocation,
  isPrivateIp,
  parseBrowser,
  parseDevice,
  resolveLocation,
  signInContextFromHeaders,
} from "./sign-in-context"

describe("parseBrowser", () => {
  it("reads Chrome and skips the Safari token", () => {
    expect(
      parseBrowser(
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
      ),
    ).toBe("Chrome 128")
  })

  it("reads Safari on iPhone", () => {
    expect(
      parseBrowser(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      ),
    ).toBe("Safari 18")
  })

  it("prefers the client-hint brand", () => {
    expect(parseBrowser("Mozilla/5.0", `"Chromium";v="128", "Google Chrome";v="128"`)).toBe(
      "Google Chrome 128",
    )
  })
})

describe("parseDevice", () => {
  it("detects iPhone, Mac, and Android model", () => {
    const empty = new Headers()
    expect(parseDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", empty)).toBe(
      "iPhone",
    )
    expect(parseDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", empty)).toBe("Mac")
    expect(
      parseDevice("Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36", empty),
    ).toBe("Pixel 8")
  })
})

describe("client IP", () => {
  it("prefers Cloudflare's visitor IP over Vercel", () => {
    const headers = new Headers({
      "cf-connecting-ip": "41.90.10.20",
      "x-forwarded-for": "172.64.0.1, 41.90.10.20",
      "x-real-ip": "172.64.0.1",
    })
    expect(clientIpFromHeaders(headers)).toBe("41.90.10.20")
  })

  it("skips private addresses in x-forwarded-for", () => {
    const headers = new Headers({
      "x-forwarded-for": "127.0.0.1, 10.0.0.4, 102.0.12.8",
    })
    expect(clientIpFromHeaders(headers)).toBe("102.0.12.8")
  })

  it("treats loopback and RFC1918 as private", () => {
    expect(isPrivateIp("127.0.0.1")).toBe(true)
    expect(isPrivateIp("10.1.1.1")).toBe(true)
    expect(isPrivateIp("192.168.0.9")).toBe(true)
    expect(isPrivateIp("41.90.10.20")).toBe(false)
  })
})

describe("resolveLocation", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("looks up the visitor IP instead of the Vercel edge city", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL) => {
        expect(String(url)).toContain("41.90.10.20")
        return new Response(
          JSON.stringify({
            success: true,
            city: "Nairobi",
            country: "Kenya",
            country_code: "KE",
          }),
        )
      }),
    )
    const headers = new Headers({
      "cf-connecting-ip": "41.90.10.20",
      "cf-ipcountry": "KE",
      "x-vercel-ip-city": "Washington",
      "x-vercel-ip-country": "US",
    })
    expect(await resolveLocation(headers)).toBe("Nairobi, Kenya")
  })

  it("does not mix a Cloudflare country with a Vercel edge city", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })))
    const headers = new Headers({
      "cf-connecting-ip": "41.90.10.20",
      "cf-ray": "abc-NBO",
      "cf-ipcountry": "KE",
      "x-vercel-ip-city": "Washington",
      "x-vercel-ip-country": "US",
    })
    expect(await resolveLocation(headers)).toBe("Kenya")
  })

  it("uses Vercel geo when the request did not come through Cloudflare", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })))
    const headers = new Headers({
      "x-vercel-ip-city": "Nairobi",
      "x-vercel-ip-country": "KE",
    })
    expect(await resolveLocation(headers)).toBe("Nairobi, Kenya")
  })
})

describe("formatLocation", () => {
  it("joins city and country", () => {
    expect(formatLocation("Nairobi", "Kenya")).toBe("Nairobi, Kenya")
  })
})

describe("signInContextFromHeaders", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("omits empty fields", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("nope", { status: 500 })))
    expect(await signInContextFromHeaders(new Headers())).toEqual({})
  })
})

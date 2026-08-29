import { describe, expect, it } from "vitest"
import {
  parseBrowser,
  parseDevice,
  parseLocation,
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

describe("parseLocation", () => {
  it("joins Vercel city and country", () => {
    const headers = new Headers({
      "x-vercel-ip-city": "Nairobi",
      "x-vercel-ip-country": "KE",
    })
    expect(parseLocation(headers)).toBe("Nairobi, Kenya")
  })

  it("decodes a city and skips a bogus country", () => {
    const headers = new Headers({
      "x-vercel-ip-city": "New%20York",
      "x-vercel-ip-country": "XX",
    })
    expect(parseLocation(headers)).toBe("New York")
  })
})

describe("signInContextFromHeaders", () => {
  it("omits empty fields", () => {
    expect(signInContextFromHeaders(new Headers())).toEqual({})
  })
})

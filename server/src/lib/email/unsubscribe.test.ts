import { describe, expect, it } from "vitest"
import {
  emailFromUnsubscribeToken,
  maskEmail,
  unsubscribeToken,
} from "./unsubscribe"

describe("unsubscribe tokens", () => {
  it("round-trips a normalized address", () => {
    const token = unsubscribeToken("  Ada@Skillssync.xyz ")
    expect(emailFromUnsubscribeToken(token)).toBe("ada@skillssync.xyz")
  })

  it("rejects a tampered payload", () => {
    const token = unsubscribeToken("ada@skillssync.xyz")
    const parsed = JSON.parse(Buffer.from(token, "base64url").toString("utf8")) as {
      e: string
      s: string
    }
    parsed.e = "other@skillssync.xyz"
    const forged = Buffer.from(JSON.stringify(parsed)).toString("base64url")
    expect(emailFromUnsubscribeToken(forged)).toBeNull()
  })

  it("rejects junk", () => {
    expect(emailFromUnsubscribeToken("not-a-token")).toBeNull()
    expect(emailFromUnsubscribeToken("")).toBeNull()
  })
})

describe("maskEmail", () => {
  it("keeps the domain and two local characters", () => {
    expect(maskEmail("ada@skillssync.xyz")).toBe("ad•••@skillssync.xyz")
  })

  it("keeps a single-character local part", () => {
    expect(maskEmail("a@skillssync.xyz")).toBe("a•••@skillssync.xyz")
  })
})

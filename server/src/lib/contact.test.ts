import { describe, expect, it } from "vitest"
import { escapeHtml, validateContact } from "./contact"

const good = { name: " Ada ", email: "Ada@Example.com ", topic: "Bug or idea", message: "The upload button does nothing." }

describe("validateContact", () => {
  it("trims and lowercases a valid message", () => {
    expect(validateContact(good)).toEqual({ name: "Ada", email: "ada@example.com", topic: "Bug or idea", message: good.message })
  })

  it("rejects bad input with a readable reason", () => {
    expect(validateContact({ ...good, name: "" })).toBe("Please enter your name.")
    expect(validateContact({ ...good, email: "nope" })).toBe("Please enter a valid email address.")
    expect(validateContact({ ...good, topic: "Hacking" })).toBe("Please choose a topic.")
    expect(validateContact({ ...good, message: "hi" })).toBe("Please write a little more so we can help.")
    expect(validateContact({ ...good, message: "x".repeat(5001) })).toMatch(/under 5000/)
    expect(validateContact({ ...good, name: 42 })).toBe("Please enter your name.")
  })
})

describe("escapeHtml", () => {
  it("neutralises markup in the emailed message", () => {
    expect(escapeHtml(`<script>alert("x")</script>&'`)).toBe("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;&amp;&#39;")
  })
})

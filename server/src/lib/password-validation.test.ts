import { describe, expect, it } from "vitest"
import { validatePasswordStrength } from "./password-validation"

describe("validatePasswordStrength", () => {
  it("accepts a strong password", () => {
    const result = validatePasswordStrength("StrongPass123!")

    expect(result.isValid).toBe(true)
    expect(result.strength).toBe("strong")
    expect(result.errors).toEqual([])
  })

  it("rejects a weak password", () => {
    const result = validatePasswordStrength("password")

    expect(result.isValid).toBe(false)
    expect(result.strength).toBe("weak")
    expect(result.errors).toContain("Password must contain at least one uppercase letter")
    expect(result.errors).toContain("Password must contain at least one number")
    expect(result.errors).toContain("Password must contain at least one special character (!@#$%^&*...)")
  })
})

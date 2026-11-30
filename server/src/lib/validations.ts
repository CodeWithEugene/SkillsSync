import { z } from "zod"
import { validatePasswordStrength } from "./password-validation"

export const SOC_CODE_RE = /^\d{2}-\d{4}\.\d{2}$/

const optionalTrimmedString = z.preprocess(
  (value) => {
    if (typeof value === "string") return value.trim()
    return value
  },
  z.union([z.string().min(1), z.literal("")]).transform((value) => (value === "" ? undefined : value)).optional(),
)

const optionalSocCode = z.preprocess(
  (value) => {
    if (typeof value === "string") return value.trim()
    return value
  },
  z.union([z.string().regex(SOC_CODE_RE, "That career code isn't valid."), z.literal("")]).transform((value) => (value === "" ? undefined : value)).optional(),
)

const optionalEducationLevel = z.preprocess(
  (value) => {
    if (typeof value === "string") return value.trim()
    return value
  },
  z.union([z.enum(["high-school", "undergraduate", "graduate", "self-taught"]), z.literal("")]).transform((value) => (value === "" ? undefined : value)).optional(),
)

const optionalTopPriority = z.preprocess(
  (value) => {
    if (typeof value === "string") return value.trim()
    return value
  },
  z.union([z.enum(["finding-internship", "degree-worth", "skill-gaps"]), z.literal("")]).transform((value) => (value === "" ? undefined : value)).optional(),
)

// Custom password validation for Zod
const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, "Password must contain at least one special character")
  .refine(
    (password) => {
      const validation = validatePasswordStrength(password)
      return validation.isValid
    },
    {
      message: "Password does not meet security requirements",
    }
  )

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
})

export const onboardingSchema = z
  .object({
    careerGoal: optionalTrimmedString.pipe(z.string().trim().min(1, "A career goal is required to finish onboarding.").optional()),
    socCode: optionalSocCode,
    socTitle: optionalTrimmedString,
    educationLevel: optionalEducationLevel,
    currentStudy: optionalTrimmedString,
    studyYear: optionalTrimmedString,
    topPriority: optionalTopPriority,
    courses: optionalTrimmedString,
  })
  .superRefine((data, ctx) => {
    const hasAnyValue = Object.values(data).some((value) => value !== undefined && value !== null && value !== "")
    if (!hasAnyValue) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "At least one onboarding field is required.",
      })
    }
  })

export const registerSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  })

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type OnboardingInput = z.infer<typeof onboardingSchema>

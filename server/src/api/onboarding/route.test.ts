import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { POST } from "./route"
import { createClient } from "../../lib/supabase/server"
import { createUserGoal, getUserGoal, updateUserGoal } from "../../lib/db"

vi.mock("../../lib/supabase/server", () => ({
  createClient: vi.fn(),
}))

vi.mock("../../lib/db", () => ({
  createUserGoal: vi.fn(),
  getUserGoal: vi.fn(),
  updateUserGoal: vi.fn(),
}))

describe("POST /api/onboarding", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  function makeRequest(body: unknown) {
    return new NextRequest("http://localhost/api/onboarding", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    })
  }

  it("creates a new user goal on first onboarding completion", async () => {
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }),
      },
    } as any)
    vi.mocked(getUserGoal).mockResolvedValue(null)
    vi.mocked(createUserGoal).mockResolvedValue({
      id: "goal-1",
      userId: "user-1",
      currentStudy: "Computer Science",
      wantToStudy: null,
      studyDuration: null,
      careerGoal: "Software Engineer",
      socCode: "15-1252.00",
      socTitle: "Software Engineer",
      skillGoal: null,
      educationLevel: "undergraduate",
      studyYear: "Year 3",
      topPriority: "finding-internship",
      courses: "Algorithms",
      isPublic: false,
      onboardingCompleted: true,
      walletAddress: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    } as any)

    const response = await POST(makeRequest({
      careerGoal: "Software Engineer",
      socCode: "15-1252.00",
      socTitle: "Software Engineer",
      educationLevel: "undergraduate",
      currentStudy: "Computer Science",
      studyYear: "Year 3",
      topPriority: "finding-internship",
      courses: "Algorithms",
    }))

    expect(response.status).toBe(201)
    expect(createUserGoal).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({
        careerGoal: "Software Engineer",
        socCode: "15-1252.00",
        socTitle: "Software Engineer",
      }),
    )
  })

  it("updates the existing user goal when onboarding is submitted again", async () => {
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }),
      },
    } as any)
    vi.mocked(getUserGoal).mockResolvedValue({
      id: "goal-1",
      userId: "user-1",
      currentStudy: null,
      wantToStudy: null,
      studyDuration: null,
      careerGoal: "Old Goal",
      socCode: null,
      socTitle: null,
      skillGoal: null,
      educationLevel: null,
      studyYear: null,
      topPriority: null,
      courses: null,
      isPublic: false,
      onboardingCompleted: true,
      walletAddress: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    } as any)
    vi.mocked(updateUserGoal).mockResolvedValue({
      id: "goal-1",
      userId: "user-1",
      currentStudy: "Computer Science",
      wantToStudy: null,
      studyDuration: null,
      careerGoal: "Data Engineer",
      socCode: "15-1251.00",
      socTitle: "Data Engineer",
      skillGoal: null,
      educationLevel: "graduate",
      studyYear: "Year 4",
      topPriority: "skill-gaps",
      courses: "ML",
      isPublic: false,
      onboardingCompleted: true,
      walletAddress: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    } as any)

    const response = await POST(makeRequest({
      careerGoal: "Data Engineer",
      socCode: "15-1251.00",
      socTitle: "Data Engineer",
      educationLevel: "graduate",
      currentStudy: "Computer Science",
      studyYear: "Year 4",
      topPriority: "skill-gaps",
      courses: "ML",
    }))

    expect(response.status).toBe(200)
    expect(updateUserGoal).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({
        careerGoal: "Data Engineer",
        onboardingCompleted: true,
      }),
    )
    expect(createUserGoal).not.toHaveBeenCalled()
  })

  it("allows partial onboarding updates without requiring every field", async () => {
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }),
      },
    } as any)
    vi.mocked(getUserGoal).mockResolvedValue({
      id: "goal-1",
      userId: "user-1",
      currentStudy: null,
      wantToStudy: null,
      studyDuration: null,
      careerGoal: "Existing Goal",
      socCode: null,
      socTitle: null,
      skillGoal: null,
      educationLevel: null,
      studyYear: null,
      topPriority: null,
      courses: null,
      isPublic: false,
      onboardingCompleted: true,
      walletAddress: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    } as any)
    vi.mocked(updateUserGoal).mockResolvedValue({
      id: "goal-1",
      userId: "user-1",
      currentStudy: "Computer Engineering",
      wantToStudy: null,
      studyDuration: null,
      careerGoal: "Existing Goal",
      socCode: null,
      socTitle: null,
      skillGoal: null,
      educationLevel: null,
      studyYear: null,
      topPriority: null,
      courses: null,
      isPublic: false,
      onboardingCompleted: true,
      walletAddress: null,
      createdAt: "2024-01-01T00:00:00.000Z",
      updatedAt: "2024-01-01T00:00:00.000Z",
    } as any)

    const response = await POST(makeRequest({ currentStudy: "Computer Engineering" }))

    expect(response.status).toBe(200)
    expect(updateUserGoal).toHaveBeenCalledWith(
      "user-1",
      expect.objectContaining({ currentStudy: "Computer Engineering", onboardingCompleted: true }),
    )
  })

  it("returns a 400 response for invalid onboarding payloads", async () => {
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } }),
      },
    } as any)

    const response = await POST(makeRequest({
      careerGoal: "",
      socCode: "not-a-code",
    }))
    const payload = await response.json()

    expect(response.status).toBe(400)
    expect(payload.error).toBeTruthy()
  })

  it("returns a 401 response for unauthorized requests", async () => {
    vi.mocked(createClient).mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
    } as any)

    const response = await POST(makeRequest({ careerGoal: "Software Engineer" }))
    const payload = await response.json()

    expect(response.status).toBe(401)
    expect(payload.error).toBe("Unauthorized")
  })
})

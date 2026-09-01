import { describe, expect, it } from "vitest"
import { buildSkillCertificateData } from "@/lib/skill-certificate"
import type { ExtractedSkill } from "@/lib/db"

const sampleSkills: ExtractedSkill[] = [
  {
    id: "1",
    userId: "u1",
    documentId: "d1",
    skillName: "Python",
    category: "Programming",
    skillType: "technical",
    confidenceScore: 0.92,
    evidenceText: "Used in assignment",
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "2",
    userId: "u1",
    documentId: "d1",
    skillName: "Teamwork",
    category: "Collaboration",
    skillType: "soft",
    confidenceScore: 0.8,
    evidenceText: "Group project",
    createdAt: "2026-01-01T00:00:00Z",
  },
]

describe("buildSkillCertificateData", () => {
  it("marks stale when on-chain hash differs from current skills", () => {
    const certificate = buildSkillCertificateData({
      skills: sampleSkills,
      userGoal: {
        id: "g1",
        userId: "u1",
        currentStudy: null,
        wantToStudy: null,
        studyDuration: null,
        careerGoal: "Data Scientist",
        socCode: null,
        socTitle: "Data Scientist",
        skillGoal: null,
        educationLevel: null,
        studyYear: null,
        topPriority: null,
        courses: null,
        isPublic: false,
        onboardingCompleted: true,
        walletAddress: "0x1234567890123456789012345678901234567890",
        createdAt: "2026-01-01T00:00:00Z",
        updatedAt: "2026-01-01T00:00:00Z",
      },
      email: "alex@example.com",
      attestation: null,
      onChainProfileHash: "0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      onChainTimestamp: 1_700_000_000,
      recordedOnChain: true,
      contractAddress: "0xabcdefabcdefabcdefabcdefabcdefabcdefabcd",
    })

    expect(certificate.recordedOnChain).toBe(true)
    expect(certificate.isStale).toBe(true)
    expect(certificate.matchesCurrentSkills).toBe(false)
    expect(certificate.topSkills).toContain("Python")
    expect(certificate.certificateId.startsWith("SS-")).toBe(true)
  })
})

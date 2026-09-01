import type { ExtractedSkill, OnchainAttestation, UserGoal } from "@/lib/db"
import { getBaseExplorerUrl } from "@/lib/base-contract"
import { computeSkillsProfileHash } from "@/lib/skills-hash"

export type SkillCertificateData = {
  certificateId: string
  holderLabel: string
  holderEmail: string | null
  careerTarget: string | null
  skillCount: number
  uniqueSkillCount: number
  technicalCount: number
  softCount: number
  transferableCount: number
  topSkills: string[]
  profileHash: string
  currentProfileHash: string
  walletAddress: string | null
  chainId: number
  chainName: string
  txHash: string | null
  txUrl: string | null
  contractAddress: string | null
  contractUrl: string | null
  recordedAt: string | null
  recordedOnChain: boolean
  matchesCurrentSkills: boolean
  isStale: boolean
}

function uniqueSkillNames(skills: ExtractedSkill[], limit = 12): string[] {
  const seen = new Set<string>()
  const names: string[] = []
  for (const skill of skills) {
    const key = skill.skillName.trim().toLowerCase()
    if (!key || seen.has(key)) continue
    seen.add(key)
    names.push(skill.skillName.trim())
    if (names.length >= limit) break
  }
  return names
}

function holderLabelFromEmail(email: string | null | undefined): string {
  if (!email) return "SkillSync Graduate"
  const local = email.split("@")[0]?.trim()
  if (!local) return "SkillSync Graduate"
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

export function buildSkillCertificateData(input: {
  skills: ExtractedSkill[]
  userGoal: UserGoal | null
  email: string | null | undefined
  attestation: OnchainAttestation | null
  onChainProfileHash: string | null
  onChainTimestamp: number | null
  recordedOnChain: boolean
  contractAddress: string | null
}): SkillCertificateData {
  const {
    skills,
    userGoal,
    email,
    attestation,
    onChainProfileHash,
    onChainTimestamp,
    recordedOnChain,
    contractAddress,
  } = input

  const currentProfileHash = computeSkillsProfileHash(skills)
  const profileHash = attestation?.profileHash ?? onChainProfileHash ?? currentProfileHash
  const chainId = attestation?.chainId ?? Number(process.env.NEXT_PUBLIC_BASE_CHAIN_ID ?? 84532)
  const explorer = getBaseExplorerUrl(chainId)
  const chainName = chainId === 8453 ? "Base Mainnet" : "Base Sepolia"
  const walletAddress = userGoal?.walletAddress ?? null
  const matchesCurrentSkills =
    recordedOnChain &&
    !!onChainProfileHash &&
    onChainProfileHash.toLowerCase() === currentProfileHash.toLowerCase()

  const recordedAt =
    attestation?.createdAt ??
    (onChainTimestamp ? new Date(onChainTimestamp * 1000).toISOString() : null)

  return {
    certificateId: `SS-${profileHash.slice(2, 10).toUpperCase()}`,
    holderLabel: holderLabelFromEmail(email),
    holderEmail: email ?? null,
    careerTarget: userGoal?.socTitle ?? userGoal?.careerGoal ?? null,
    skillCount: skills.length,
    uniqueSkillCount: uniqueSkillNames(skills, 999).length,
    technicalCount: skills.filter((s) => s.skillType === "technical").length,
    softCount: skills.filter((s) => s.skillType === "soft").length,
    transferableCount: skills.filter((s) => s.skillType === "transferable").length,
    topSkills: uniqueSkillNames(skills, 12),
    profileHash,
    currentProfileHash,
    walletAddress,
    chainId,
    chainName,
    txHash: attestation?.txHash ?? null,
    txUrl: attestation?.txHash ? `${explorer}/tx/${attestation.txHash}` : null,
    contractAddress,
    contractUrl: contractAddress ? `${explorer}/address/${contractAddress}` : null,
    recordedAt,
    recordedOnChain,
    matchesCurrentSkills,
    isStale: recordedOnChain && !matchesCurrentSkills,
  }
}

export function formatCertificateDate(iso: string | null): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

export function shortHash(hash: string, head = 10, tail = 8): string {
  if (hash.length <= head + tail + 3) return hash
  return `${hash.slice(0, head)}…${hash.slice(-tail)}`
}

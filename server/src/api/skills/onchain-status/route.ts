import { createClient } from "../../../lib/supabase/server"
import {
  getExtractedSkills,
  getOnchainAttestation,
  getUserGoal,
} from "../../../lib/db"
import {
  getBaseChainId,
  getBaseExplorerUrl,
  getSkillsRegistryAddress,
  SKILLS_REGISTRY_ABI,
} from "../../../lib/base-contract"
import { getBasePublicClient } from "../../../lib/base-client"
import { computeSkillsProfileHash } from "../../../lib/skills-hash"
import { buildSkillCertificateData } from "../../../lib/skill-certificate"
import { NextResponse } from "next/server"
import { HTTP, apiError, upstreamStatus } from "../../../lib/api-errors"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const contractAddress = getSkillsRegistryAddress()
    const chainId = getBaseChainId()
    const explorer = getBaseExplorerUrl(chainId)

    const [skills, goal, attestation] = await Promise.all([
      getExtractedSkills(user.id),
      getUserGoal(user.id),
      getOnchainAttestation(user.id),
    ])

    const currentProfileHash = computeSkillsProfileHash(skills)
    const walletAddress = goal?.walletAddress

    if (!contractAddress || !walletAddress) {
      const certificate = buildSkillCertificateData({
        skills,
        userGoal: goal,
        email: user.email,
        attestation,
        onChainProfileHash: null,
        onChainTimestamp: null,
        recordedOnChain: false,
        contractAddress: contractAddress ?? null,
      })

      return NextResponse.json({
        recorded: false,
        profileHash: null,
        currentProfileHash,
        matchesCurrentSkills: false,
        timestamp: null,
        txUrl: attestation?.txHash ? `${explorer}/tx/${attestation.txHash}` : null,
        walletAddress: walletAddress ?? null,
        contractAddress: contractAddress ?? null,
        contractUrl: contractAddress ? `${explorer}/address/${contractAddress}` : null,
        chainId,
        certificate,
      })
    }

    const client = getBasePublicClient(chainId)
    let profileHash: string | undefined
    let timestamp: bigint | undefined

    try {
      ;[profileHash, timestamp] = await client.readContract({
        address: contractAddress,
        abi: SKILLS_REGISTRY_ABI,
        functionName: "getAttestation",
        args: [walletAddress as `0x${string}`],
      })
    } catch (rpcError) {
      console.error("[skills/onchain-status] RPC read failed:", rpcError)
      return apiError(
        "Couldn't reach the Base network to check your attestation. Please try again.",
        upstreamStatus(rpcError),
      )
    }

    const zeroHash =
      "0x0000000000000000000000000000000000000000000000000000000000000000"
    const isRecorded =
      profileHash !== undefined &&
      profileHash !== zeroHash &&
      Number(timestamp ?? 0) > 0

    const matchesCurrentSkills =
      isRecorded &&
      profileHash!.toLowerCase() === currentProfileHash.toLowerCase()

    const txUrl = attestation?.txHash
      ? `${explorer}/tx/${attestation.txHash}`
      : null

    const certificate = buildSkillCertificateData({
      skills,
      userGoal: goal,
      email: user.email,
      attestation,
      onChainProfileHash: isRecorded ? profileHash! : null,
      onChainTimestamp: isRecorded ? Number(timestamp) : null,
      recordedOnChain: isRecorded,
      contractAddress,
    })

    return NextResponse.json({
      recorded: isRecorded,
      profileHash: isRecorded ? profileHash : null,
      currentProfileHash,
      matchesCurrentSkills,
      timestamp: isRecorded ? Number(timestamp) : null,
      txUrl,
      walletAddress,
      contractAddress,
      contractUrl: `${explorer}/address/${contractAddress}`,
      chainId,
      certificate,
    })
  } catch (error) {
    console.error("[skills/onchain-status] GET error:", error)
    return apiError("Failed to get onchain status", HTTP.INTERNAL_SERVER_ERROR)
  }
}

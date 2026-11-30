import { createClient } from "../../../lib/supabase/server"
import {
  getExtractedSkills,
  getOnchainAttestation,
  getUserGoal,
} from "../../../lib/db"
import {
  getBaseChainId,
  getSkillsRegistryAddress,
  SKILLS_REGISTRY_ABI,
} from "../../../lib/base-contract"
import { getBasePublicClient } from "../../../lib/base-client"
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
    const [skills, goal, attestation] = await Promise.all([
      getExtractedSkills(user.id),
      getUserGoal(user.id),
      getOnchainAttestation(user.id),
    ])

    if (skills.length === 0) {
      return apiError(
        "Upload proof and extract skills before generating a certificate.",
        HTTP.BAD_REQUEST,
      )
    }

    const walletAddress = goal?.walletAddress
    let onChainProfileHash: string | null = null
    let onChainTimestamp: number | null = null
    let recordedOnChain = false

    if (contractAddress && walletAddress) {
      const client = getBasePublicClient(chainId)
      try {
        const [profileHash, timestamp] = await client.readContract({
          address: contractAddress,
          abi: SKILLS_REGISTRY_ABI,
          functionName: "getAttestation",
          args: [walletAddress as `0x${string}`],
        })
        const zeroHash =
          "0x0000000000000000000000000000000000000000000000000000000000000000"
        recordedOnChain =
          profileHash !== zeroHash && Number(timestamp ?? 0) > 0
        if (recordedOnChain) {
          onChainProfileHash = profileHash
          onChainTimestamp = Number(timestamp)
        }
      } catch (rpcError) {
        console.error("[skills/certificate] RPC read failed:", rpcError)
        return apiError(
          "Couldn't reach the Base network to verify your certificate.",
          upstreamStatus(rpcError),
        )
      }
    }

    const certificate = buildSkillCertificateData({
      skills,
      userGoal: goal,
      email: user.email,
      attestation,
      onChainProfileHash,
      onChainTimestamp,
      recordedOnChain,
      contractAddress: contractAddress ?? null,
    })

    return NextResponse.json({ certificate })
  } catch (error) {
    console.error("[skills/certificate] GET error:", error)
    return apiError("Failed to load skill certificate", HTTP.INTERNAL_SERVER_ERROR)
  }
}

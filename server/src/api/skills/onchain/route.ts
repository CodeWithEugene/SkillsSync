import { createClient } from "../../../lib/supabase/server"
import {
  getExtractedSkills,
  getOnchainAttestation,
  getUserGoal,
  upsertOnchainAttestation,
} from "../../../lib/db"
import { NextResponse } from "next/server"
import { HASH_32_RE, HTTP, apiError, readJsonBody } from "../../../lib/api-errors"
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
  getBaseExplorerUrl,
} from "../../../lib/base-contract"
import { computeSkillsProfileHash } from "../../../lib/skills-hash"
import { verifyAttestationTransaction } from "../../../lib/onchain-verify"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const attestation = await getOnchainAttestation(user.id)
    if (!attestation) {
      return NextResponse.json({ attestation: null })
    }

    const baseUrl = getBaseExplorerUrl(attestation.chainId)
    return NextResponse.json({
      attestation: {
        ...attestation,
        txUrl: `${baseUrl}/tx/${attestation.txHash}`,
      },
    })
  } catch (error) {
    console.error("[skills/onchain] GET error:", error)
    return apiError("Failed to get onchain attestation", HTTP.INTERNAL_SERVER_ERROR)
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const parsed = await readJsonBody<{
      txHash?: string
      profileHash?: string
      chainId?: number
    }>(request)
    if (!parsed.ok) return parsed.response

    const { txHash, profileHash, chainId } = parsed.data

    if (!txHash || !profileHash || chainId == null) {
      return apiError(
        "txHash, profileHash, and chainId are required",
        HTTP.BAD_REQUEST,
      )
    }

    if (!HASH_32_RE.test(txHash)) {
      return apiError("That transaction hash isn't valid.", HTTP.BAD_REQUEST)
    }
    if (!HASH_32_RE.test(profileHash)) {
      return apiError("That profile hash isn't valid.", HTTP.BAD_REQUEST)
    }
    if (chainId !== BASE_MAINNET_CHAIN_ID && chainId !== BASE_SEPOLIA_CHAIN_ID) {
      return apiError(
        "Attestations are only supported on Base mainnet and Base Sepolia.",
        HTTP.BAD_REQUEST,
      )
    }

    const [goal, skills] = await Promise.all([
      getUserGoal(user.id),
      getExtractedSkills(user.id),
    ])

    if (!goal?.walletAddress) {
      return apiError(
        "Link a wallet to your account before recording on Base.",
        HTTP.BAD_REQUEST,
      )
    }

    const expectedProfileHash = computeSkillsProfileHash(skills)
    if (expectedProfileHash.toLowerCase() !== profileHash.toLowerCase()) {
      return apiError(
        "Your skill inventory changed. Refresh and record again.",
        HTTP.BAD_REQUEST,
      )
    }

    try {
      await verifyAttestationTransaction({
        txHash: txHash as `0x${string}`,
        chainId,
        expectedWallet: goal.walletAddress as `0x${string}`,
        expectedProfileHash: profileHash as `0x${string}`,
      })
    } catch (verifyError) {
      const message =
        verifyError instanceof Error
          ? verifyError.message
          : "Could not verify that transaction on Base."
      return apiError(message, HTTP.BAD_REQUEST)
    }

    const attestation = await upsertOnchainAttestation(user.id, {
      txHash,
      profileHash,
      chainId,
    })

    const txUrl = `${getBaseExplorerUrl(chainId)}/tx/${attestation.txHash}`
    const { notifyUser } = await import("../../../lib/email/events")
    notifyUser("onchain_recorded", user, { txUrl })
    return NextResponse.json({
      attestation: {
        ...attestation,
        txUrl,
      },
    })
  } catch (error) {
    console.error("[skills/onchain] POST error:", error)
    return apiError("Failed to save onchain attestation", HTTP.INTERNAL_SERVER_ERROR)
  }
}

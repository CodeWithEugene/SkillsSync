import { createClient } from "@/lib/supabase/server"
import { getOnchainAttestation, upsertOnchainAttestation } from "@/lib/db"
import { NextResponse } from "next/server"
import { HASH_32_RE, HTTP, apiError, readJsonBody } from "@/lib/api-errors"
import { BASE_MAINNET_CHAIN_ID, BASE_SEPOLIA_CHAIN_ID } from "@/lib/base-contract"

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    // `null` with a 200 is deliberate: "you haven't recorded one yet" is a
    // valid answer to this question, not a missing resource.
    const attestation = await getOnchainAttestation(user.id)
    if (!attestation) {
      return NextResponse.json({ attestation: null })
    }

    const baseUrl =
      attestation.chainId === 8453
        ? "https://basescan.org"
        : "https://sepolia.basescan.org"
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

    // This row is what we later show as proof, so reject anything that isn't a
    // real hash rather than storing junk and failing at display time.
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

    const attestation = await upsertOnchainAttestation(user.id, {
      txHash,
      profileHash,
      chainId,
    })

    const baseUrl =
      chainId === 8453 ? "https://basescan.org" : "https://sepolia.basescan.org"
    const txUrl = `${baseUrl}/tx/${attestation.txHash}`
    const { notifyUser } = await import("@/lib/email/events")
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

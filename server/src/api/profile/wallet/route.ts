import { createClient } from "../../../lib/supabase/server"
import { updateUserGoal, getUserGoal } from "../../../lib/db"
import {
  consumeWalletLinkNonce,
  parseNonceFromMessage,
} from "../../../lib/wallet-nonce"
import { createPublicClient, http } from "viem"
import { baseSepolia, base } from "viem/chains"
import { getBaseChainId } from "../../../lib/base-contract"
import { NextResponse } from "next/server"
import {
  EVM_ADDRESS_RE,
  HTTP,
  apiError,
  readJsonBody,
  upstreamStatus,
} from "../../../lib/api-errors"

function getPublicClient(chainId: number) {
  const chain = chainId === 8453 ? base : baseSepolia
  const rpc =
    process.env.NEXT_PUBLIC_BASE_RPC_URL ||
    (chainId === 8453 ? "https://mainnet.base.org" : "https://sepolia.base.org")
  return createPublicClient({
    chain,
    transport: http(rpc),
  })
}

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return apiError("Unauthorized", HTTP.UNAUTHORIZED)
    }

    const goal = await getUserGoal(user.id)
    const address = goal?.walletAddress ?? null
    return NextResponse.json({ address })
  } catch (error) {
    console.error("[profile/wallet] GET error:", error)
    return apiError("Failed to get wallet", HTTP.INTERNAL_SERVER_ERROR)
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
      address?: string
      message?: string
      signature?: string
    }>(request)
    if (!parsed.ok) return parsed.response

    const { address, message, signature } = parsed.data

    if (!address || !message || typeof message !== "string" || !signature) {
      return apiError(
        "address, message, and signature are required",
        HTTP.BAD_REQUEST,
      )
    }

    // Check the shape before handing these to viem, which throws on malformed
    // input — that throw would otherwise land in the catch below as a 500.
    if (!EVM_ADDRESS_RE.test(address)) {
      return apiError("That wallet address isn't valid.", HTTP.BAD_REQUEST)
    }
    if (typeof signature !== "string" || !signature.startsWith("0x")) {
      return apiError("That signature isn't valid.", HTTP.BAD_REQUEST)
    }

    const nonce = parseNonceFromMessage(message)
    if (!nonce || !consumeWalletLinkNonce(nonce)) {
      return apiError("Invalid or expired nonce", HTTP.UNAUTHORIZED)
    }

    const chainId = getBaseChainId()
    const client = getPublicClient(chainId)

    let valid: boolean
    try {
      valid = await client.verifyMessage({
        address: address as `0x${string}`,
        message,
        signature: signature as `0x${string}`,
      })
    } catch (verifyError) {
      // Distinguish "your signature is garbage" (400) from "the Base RPC is
      // down" (502/503) — a blanket 500 conflates the two.
      console.error("[profile/wallet] Signature verification failed:", verifyError)
      const status = upstreamStatus(verifyError)
      return status === HTTP.BAD_GATEWAY
        ? apiError("That signature couldn't be verified.", HTTP.BAD_REQUEST)
        : apiError(
            "Couldn't reach the Base network to verify your signature. Please try again.",
            status,
          )
    }

    if (!valid) {
      return apiError("Invalid signature", HTTP.UNAUTHORIZED)
    }

    let goal = await getUserGoal(user.id)
    if (!goal) {
      const { createUserGoal } = await import("../../../lib/db")
      goal = await createUserGoal(user.id, {})
    }

    const linked = address.toLowerCase()
    await updateUserGoal(user.id, { walletAddress: linked })
    if (goal.walletAddress?.toLowerCase() !== linked) {
      const { notifyUser } = await import("../../../lib/email/events")
      notifyUser("wallet_linked", user, { walletAddress: linked })
    }

    return NextResponse.json({ success: true, address: linked })
  } catch (error) {
    console.error("[profile/wallet] Error:", error)
    return apiError("Failed to link wallet", HTTP.INTERNAL_SERVER_ERROR)
  }
}

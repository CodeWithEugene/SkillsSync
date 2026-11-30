import { createWalletLinkNonce } from "../../../../lib/wallet-nonce"
import { NextResponse } from "next/server"
import { getCurrentUser } from "../../../../lib/supabase-auth"
import { HTTP, apiError } from "../../../../lib/api-errors"

export async function GET() {
  // Nonces are only ever used to link a wallet to a signed-in account, so an
  // anonymous caller has no legitimate reason to mint them.
  const user = await getCurrentUser()
  if (!user) return apiError("Unauthorized", HTTP.UNAUTHORIZED)

  try {
    const nonce = createWalletLinkNonce()
    return NextResponse.json({ nonce })
  } catch (error) {
    console.error("[profile/wallet/nonce] Failed to create nonce:", error)
    return apiError(
      "Couldn't start wallet linking. Please try again.",
      HTTP.INTERNAL_SERVER_ERROR,
    )
  }
}

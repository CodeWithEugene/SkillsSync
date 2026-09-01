import { decodeEventLog, type Hash, type Hex } from "viem"
import { getBasePublicClient } from "@/lib/base-client"
import { SKILLS_REGISTRY_ABI, getSkillsRegistryAddress } from "@/lib/base-contract"

const ATTESTATION_RECORDED = {
  type: "event",
  name: "AttestationRecorded",
  inputs: [
    { indexed: true, name: "user", type: "address" },
    { indexed: false, name: "profileHash", type: "bytes32" },
    { indexed: false, name: "timestamp", type: "uint256" },
  ],
} as const

export type VerifiedAttestationTx = {
  profileHash: Hex
  walletAddress: Hex
  timestamp: number
}

export async function verifyAttestationTransaction(input: {
  txHash: Hash
  chainId: number
  expectedWallet: Hex
  expectedProfileHash: Hex
}): Promise<VerifiedAttestationTx> {
  const contractAddress = getSkillsRegistryAddress()
  if (!contractAddress) {
    throw new Error("Skills registry contract is not configured.")
  }

  const client = getBasePublicClient(input.chainId)
  const receipt = await client.getTransactionReceipt({ hash: input.txHash })

  if (receipt.status !== "success") {
    throw new Error("That transaction did not succeed on Base.")
  }

  if (receipt.to?.toLowerCase() !== contractAddress.toLowerCase()) {
    throw new Error("That transaction was not sent to the SkillsRegistry contract.")
  }

  let decodedProfileHash: Hex | null = null
  let decodedWallet: Hex | null = null
  let decodedTimestamp: number | null = null

  for (const log of receipt.logs) {
    if (log.address.toLowerCase() !== contractAddress.toLowerCase()) continue
    try {
      const decoded = decodeEventLog({
        abi: [ATTESTATION_RECORDED, ...SKILLS_REGISTRY_ABI],
        data: log.data,
        topics: log.topics,
      })
      if (decoded.eventName !== "AttestationRecorded") continue
      decodedWallet = decoded.args.user as Hex
      decodedProfileHash = decoded.args.profileHash as Hex
      decodedTimestamp = Number(decoded.args.timestamp)
      break
    } catch {
      // Not our event — keep scanning.
    }
  }

  if (!decodedProfileHash || !decodedWallet) {
    throw new Error("No attestation event was found in that transaction.")
  }

  if (decodedWallet.toLowerCase() !== input.expectedWallet.toLowerCase()) {
    throw new Error("That transaction was not signed by your linked wallet.")
  }

  if (decodedProfileHash.toLowerCase() !== input.expectedProfileHash.toLowerCase()) {
    throw new Error("The on-chain profile hash does not match your current skill inventory.")
  }

  return {
    profileHash: decodedProfileHash,
    walletAddress: decodedWallet,
    timestamp: decodedTimestamp ?? 0,
  }
}

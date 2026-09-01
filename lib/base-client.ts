import { createPublicClient, http } from "viem"
import { base, baseSepolia } from "viem/chains"
import { BASE_MAINNET_CHAIN_ID } from "@/lib/base-contract"

export function getBasePublicClient(chainId: number) {
  const chain = chainId === BASE_MAINNET_CHAIN_ID ? base : baseSepolia
  const rpc =
    process.env.NEXT_PUBLIC_BASE_RPC_URL ||
    (chainId === BASE_MAINNET_CHAIN_ID
      ? "https://mainnet.base.org"
      : "https://sepolia.base.org")
  return createPublicClient({ chain, transport: http(rpc) })
}

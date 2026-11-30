"use client"

import { useState, useEffect } from "react"
import { useAccount, useConnect, useDisconnect, useSignMessage, useSwitchChain, useWriteContract } from "wagmi"
import { injected } from "wagmi/connectors"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { computeSkillsProfileHash } from "@server/lib/skills-hash"
import { SKILLS_REGISTRY_ABI, getBaseChainId } from "@server/lib/base-contract"
import type { ExtractedSkill } from "@server/lib/db"
import { ExternalLink, Loader2, Wallet, ShieldCheck, CheckCircle2 } from "lucide-react"
import { getWalletLinkMessage } from "@server/lib/wallet-nonce"
import { notify } from "@/lib/notify"

const REGISTRY_ADDRESS = process.env.NEXT_PUBLIC_SKILLS_REGISTRY_ADDRESS as `0x${string}` | undefined

interface RecordOnBaseProps {
  skills: ExtractedSkill[]
  onRecorded?: () => void
  embedded?: boolean
}

export function RecordOnBase({ skills, onRecorded, embedded }: RecordOnBaseProps) {
  const [linkedAddress, setLinkedAddress] = useState<string | null>(null)
  const [onchainAttestation, setOnchainAttestation] = useState<{
    txUrl: string
    txHash: string
  } | null>(null)
  const [verifiedOnChain, setVerifiedOnChain] = useState<boolean | null>(null)
  const [linkLoading, setLinkLoading] = useState(false)
  const [linkError, setLinkError] = useState<string | null>(null)

  const { address, isConnected, chain } = useAccount()
  const { connect, isPending: isConnectPending } = useConnect()
  const { disconnect } = useDisconnect()
  const { signMessageAsync } = useSignMessage()
  const { switchChainAsync, isPending: isSwitchPending } = useSwitchChain()
  const { writeContractAsync, isPending: isWritePending } = useWriteContract()

  useEffect(() => {
    const fetchWallet = async () => {
      try {
        const res = await fetch("/api/profile/wallet")
        if (res.ok) {
          const { address: a } = await res.json()
          setLinkedAddress(a ?? null)
        }
      } catch {
        setLinkedAddress(null)
      }
    }
    fetchWallet()
  }, [])

  useEffect(() => {
    const fetchOnchain = async () => {
      try {
        const res = await fetch("/api/skills/onchain")
        if (res.ok) {
          const data = await res.json()
          if (data.attestation?.txUrl) {
            setOnchainAttestation({
              txUrl: data.attestation.txUrl,
              txHash: data.attestation.txHash,
            })
          } else {
            setOnchainAttestation(null)
          }
        }
      } catch {
        setOnchainAttestation(null)
      }
    }
    fetchOnchain()
  }, [])

  useEffect(() => {
    if (!linkedAddress) {
      const timer = window.setTimeout(() => setVerifiedOnChain(null), 0)
      return () => window.clearTimeout(timer)
    }
    const fetchVerified = async () => {
      try {
        const res = await fetch("/api/skills/onchain-status")
        if (res.ok) {
          const data = await res.json()
          setVerifiedOnChain(data.recorded === true)
        } else {
          setVerifiedOnChain(false)
        }
      } catch {
        setVerifiedOnChain(false)
      }
    }
    fetchVerified()
  }, [linkedAddress])

  const handleConnect = () => {
    connect({ connector: injected() })
  }

  const handleLinkWallet = async () => {
    if (!address) return
    setLinkLoading(true)
    setLinkError(null)
    try {
      const nonceRes = await fetch("/api/profile/wallet/nonce")
      if (!nonceRes.ok) throw new Error("Unable to get wallet nonce. Please refresh and try again.")
      const { nonce } = await nonceRes.json()
      const message = getWalletLinkMessage(nonce)
      const signature = await signMessageAsync({ message })
      const linkRes = await fetch("/api/profile/wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, message, signature }),
      })
      if (!linkRes.ok) {
        const err = await linkRes.json().catch(() => ({}))
        throw new Error(err.error || "Unable to link wallet. Please review your wallet and try again.")
      }
      setLinkedAddress(address.toLowerCase())
      notify.success(
        "Wallet linked",
        `${address.slice(0, 6)}…${address.slice(-4)} is now bound to your account.`,
      )
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unable to link wallet. Please review your wallet and try again."
      setLinkError(message)
      // Skip noisy toast for user-rejected signature ("User rejected the request")
      if (!/reject/i.test(message)) {
        notify.error("Couldn't link wallet", message)
      }
    } finally {
      setLinkLoading(false)
    }
  }

  const handleRecordOnBase = async () => {
    if (!REGISTRY_ADDRESS || skills.length === 0 || !address) return
    const profileHash = computeSkillsProfileHash(skills)
    const chainId = getBaseChainId()
    try {
      if (chain?.id !== chainId && switchChainAsync) {
        await switchChainAsync({ chainId })
      }
      const hash = await writeContractAsync({
        address: REGISTRY_ADDRESS,
        abi: SKILLS_REGISTRY_ABI,
        functionName: "recordAttestation",
        args: [profileHash],
      })
      if (hash) {
        const saveRes = await fetch("/api/skills/onchain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            txHash: hash,
            profileHash,
            chainId,
          }),
        })
        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}))
          throw new Error(err.error || "Transaction sent but verification failed.")
        }
        const baseUrl =
          chainId === 8453 ? "https://basescan.org" : "https://sepolia.basescan.org"
        setOnchainAttestation({ txUrl: `${baseUrl}/tx/${hash}`, txHash: hash })
        notify.success(
          "Recorded on Base",
          `Tx ${hash.slice(0, 10)}…${hash.slice(-6)}. Verifying on-chain status…`,
        )
        onRecorded?.()
        setTimeout(() => {
          fetch("/api/skills/onchain-status")
            .then((r) => r.ok && r.json())
            .then((data) => {
              if (data?.recorded === true) setVerifiedOnChain(true)
              onRecorded?.()
            })
            .catch(() => {})
        }, 4000)
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unable to record on Base. Please try again."
      console.error("Record on Base failed:", e)
      if (!/reject/i.test(msg)) {
        notify.error("Couldn't record on Base", msg)
      }
    }
  }

  const isLinked = linkedAddress && address && linkedAddress === address.toLowerCase()
  const canRecord = REGISTRY_ADDRESS && skills.length > 0 && isLinked
  const pending = isConnectPending || linkLoading || isSwitchPending || isWritePending

  const body = (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground mb-2">
          <ShieldCheck className="size-4" />
          Record on Base
        </div>
        <p className="text-sm text-muted-foreground">
          Attest your skill profile on Base so it can be verified on-chain.
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end sm:text-right">
        {!isConnected && (
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <Button onClick={handleConnect} disabled={pending} variant="default" className="sm:min-w-[160px]">
              {isConnectPending ? (
                <Loader2 className="size-4 animate-spin mr-2" />
              ) : (
                <Wallet className="size-4 mr-2" />
              )}
              Connect Wallet
            </Button>
            {onchainAttestation && (
              <a
                href={onchainAttestation.txUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 text-sm text-primary hover:underline sm:justify-end"
              >
                Recorded on Base <ExternalLink className="size-3" />
              </a>
            )}
            {verifiedOnChain && (
              <Badge variant="secondary" className="gap-1 font-normal text-success border-success/30 bg-success/10">
                <CheckCircle2 className="size-3.5" />
                Verified on-chain
              </Badge>
            )}
          </div>
        )}

        {isConnected && !isLinked && (
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <p className="text-sm">
              Wallet: <code className="text-xs bg-muted px-1 rounded">{address}</code>
            </p>
            <Button onClick={handleLinkWallet} disabled={pending} variant="secondary" className="sm:min-w-[160px]">
              {linkLoading ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
              Link Wallet to Account
            </Button>
            {linkError && (
              <p className="text-sm text-destructive">{linkError}</p>
            )}
            <Button variant="ghost" size="sm" onClick={() => disconnect()}>
              Disconnect
            </Button>
          </div>
        )}

        {isConnected && isLinked && (
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <p className="text-sm text-muted-foreground">
              Linked: <code className="text-xs bg-muted px-1 rounded">{address?.slice(0, 6)}...{address?.slice(-4)}</code>
            </p>
            {canRecord ? (
              <Button
                onClick={handleRecordOnBase}
                disabled={pending}
                variant="default"
                className="sm:min-w-[160px]"
              >
                {isWritePending ? (
                  <Loader2 className="size-4 animate-spin mr-2" />
                ) : null}
                Record Skills on Base
              </Button>
            ) : !REGISTRY_ADDRESS ? (
              <p className="text-sm text-muted-foreground max-w-xs">
                Recording not configured (missing contract address).
              </p>
            ) : skills.length === 0 ? (
              <p className="text-sm text-muted-foreground max-w-xs">
                Upload documents and extract skills first.
              </p>
            ) : null}
            <Button variant="ghost" size="sm" onClick={() => disconnect()}>
              Disconnect Wallet
            </Button>
          </div>
        )}

        {(isConnected && (onchainAttestation || verifiedOnChain)) && (
          <div className="flex flex-wrap items-center gap-2 sm:justify-end">
            {onchainAttestation && (
              <a
                href={onchainAttestation.txUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
              >
                Recorded on Base <ExternalLink className="size-3" />
              </a>
            )}
            {verifiedOnChain && (
              <Badge variant="secondary" className="gap-1 font-normal text-success border-success/30 bg-success/10">
                <CheckCircle2 className="size-3.5" />
                Verified on-chain
              </Badge>
            )}
          </div>
        )}
      </div>
    </div>
  )

  if (embedded) return body

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">{body}</CardContent>
    </Card>
  )
}

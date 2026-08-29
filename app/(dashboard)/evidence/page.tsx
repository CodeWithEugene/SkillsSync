import { EvidenceClient } from "@/components/evidence/evidence-client"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Evidence" }

export default function EvidencePage() {
  return <EvidenceClient />
}

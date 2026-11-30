import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Playfair_Display } from "next/font/google"
import "./certificate-print.css"

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cert-display",
  display: "swap",
})

export const metadata: Metadata = { title: "Skill Certificate" }

export default function SkillCertificateLayout({ children }: { children: ReactNode }) {
  return <div className={playfair.variable}>{children}</div>
}

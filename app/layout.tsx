import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { WagmiProviderWrapper } from "@/components/providers/wagmi-provider"
import { JsonLd } from "@/components/seo/json-ld"
import "./globals.css"

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
})

const SITE_URL = "https://www.skillssync.xyz"
const OG_IMAGE = "/og-image.png"
const TITLE = "SkillsSync (SkillSync) — AI Skill Tracking & Career Readiness Platform"
const DESCRIPTION =
  "SkillsSync (SkillSync) turns university coursework, projects, and assignments into verifiable career evidence. Extract demonstrated skills, benchmark against 230+ O*NET career paths, and bridge the gap to top industry roles."

export const metadata: Metadata = {
  title: {
    default: TITLE,
    template: "%s | SkillsSync",
  },
  description: DESCRIPTION,
  applicationName: "SkillsSync",
  authors: [
    { name: "CodeWithEugene", url: "https://codewitheugene.top/" },
    { name: "SkillsSync Team", url: SITE_URL },
  ],
  generator: "Next.js",
  keywords: [
    "SkillsSync",
    "SkillSync",
    "Skills Sync",
    "Skill Sync",
    "skills",
    "skill tracking",
    "skills tracking",
    "AI skill extraction",
    "O*NET skill matching",
    "career skills",
    "coursework to career",
    "student skill portfolio",
    "career readiness",
    "job readiness assessment",
    "industry verified skills",
    "skill gap analysis",
    "verifiable career evidence",
    "academic skill mapping",
    "African graduate careers",
    "JKUAT skill sync",
    "skillssync.xyz",
    "skillsync ai",
    "university skills to jobs",
    "technical skills benchmark",
    "evidence based CV",
  ],
  referrer: "origin-when-cross-origin",
  creator: "CodeWithEugene",
  publisher: "SkillsSync",
  category: "education",
  classification: "AI Skill Tracking and Career Readiness",
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "SkillsSync",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "SkillsSync — Turn coursework into verifiable career evidence",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
    creator: "@CodeWithEugene",
    site: "@SkillsSync",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.svg", type: "image/svg+xml", sizes: "any" },
    ],
    shortcut: { url: "/favicon.svg", type: "image/svg+xml" },
    apple: { url: "/favicon.svg", type: "image/svg+xml" },
  },
  manifest: "/site.webmanifest",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <JsonLd />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="skillsync-theme">
          <WagmiProviderWrapper>{children}</WagmiProviderWrapper>
        </ThemeProvider>
        <Toaster
          position="top-right"
          theme="system"
          closeButton
          duration={5000}
          toastOptions={{
            classNames: {
              toast:
                "!rounded-md !border !border-border !bg-card !text-card-foreground !shadow-lg !font-sans",
              title: "!font-medium !text-sm capitalize",
              description: "!text-muted-foreground !text-xs",
              actionButton: "!bg-primary !text-primary-foreground !rounded-sm !text-xs capitalize",
              success: "!border-success/40",
              error: "!border-destructive/40",
              cancelButton: "!bg-muted !text-muted-foreground !rounded-sm !text-xs capitalize",
              closeButton: "!bg-muted !text-muted-foreground !border-0",
            },
          }}
        />
        <Analytics />
      </body>
    </html>
  )
}

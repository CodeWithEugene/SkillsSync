import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme-provider"
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOCIAL, TAGLINE } from "@/lib/seo"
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

const TITLE = `${SITE_NAME} | ${TAGLINE}`

export const metadata: Metadata = {
  title: {
    default: TITLE,
    template: "%s | SkillsSync",
  },
  description: SITE_DESCRIPTION,
  applicationName: "SkillsSync",
  authors: [
    { name: "CodeWithEugene", url: "https://codewitheugene.top/" },
    { name: "SkillsSync Team", url: SITE_URL },
  ],
  generator: "Next.js",
  keywords: [
    "SkillsSync",
    "SkillSync",
    "SkillsSync Global",
    "skills employers want",
    "in demand skills Kenya",
    "which skills to learn",
    "skill gap analysis",
    "career roadmap",
    "career guidance",
    "upskilling",
    "career change",
    "internship skills",
    "first job skills",
    "learning roadmap",
    "work sample portfolio",
    "career paths in demand",
    "jobs in demand Africa",
    "skills for software engineer",
    "skills for data analyst",
    "skills for digital marketing",
  ],
  referrer: "origin-when-cross-origin",
  creator: "CodeWithEugene",
  publisher: "SkillsSync",
  category: "education",
  classification: "Career guidance and skills planning",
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
    siteName: SITE_NAME,
    title: TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
    creator: "@CodeWithEugene",
    site: SOCIAL.xHandle,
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
              actionButton: "!bg-brand-blue !text-white !rounded-sm !text-xs capitalize",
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

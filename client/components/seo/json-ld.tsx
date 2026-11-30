import type React from "react"
import { FAQS } from "@/components/landing/faq-data"

const BASE_URL = "https://www.skillssync.xyz"
const REPO_URL = "https://github.com/CodeWithEugene/SkillsSync"

export function JsonLd() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${BASE_URL}/#organization`,
    name: "SkillsSync",
    alternateName: [
      "SkillSync",
      "Skills Sync",
      "Skill Sync",
      "SkillsSync AI",
      "SkillsSync Global",
      "SkillsSync Africa",
    ],
    url: BASE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${BASE_URL}/#logo`,
      url: `${BASE_URL}/logo.png`,
      caption: "SkillsSync — AI Skill Tracking & Career Readiness",
      width: 595,
      height: 118,
    },
    image: `${BASE_URL}/og-image.png`,
    description:
      "SkillsSync (also known as SkillSync) is an AI-powered skill tracking and career readiness platform that extracts demonstrated skills from coursework, notes, and university projects, benchmarking them against the U.S. Department of Labor O*NET occupational database.",
    foundingLocation: {
      "@type": "Place",
      name: "Juja, Kenya (JKUAT)",
    },
    founder: {
      "@type": "Person",
      name: "Eugene",
      url: "https://codewitheugene.top/",
    },
    sameAs: [
      REPO_URL,
      "https://codewitheugene.top/",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@skillssync.xyz",
      contactType: "customer support",
      availableLanguage: ["English", "Swahili"],
    },
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${BASE_URL}/#website`,
    url: BASE_URL,
    name: "SkillsSync",
    alternateName: ["SkillSync", "Skills Sync", "Skill Sync"],
    description:
      "Turn university coursework into verifiable career evidence. Benchmark skills against 230+ O*NET career paths.",
    publisher: {
      "@id": `${BASE_URL}/#organization`,
    },
    inLanguage: "en-US",
  }

  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${BASE_URL}/#webapp`,
    name: "SkillsSync",
    alternateName: ["SkillSync", "Skills Sync"],
    applicationCategory: "EducationalApplication",
    operatingSystem: "All modern web browsers",
    browserRequirements: "Requires JavaScript. Requires HTML5.",
    url: BASE_URL,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      category: "Free tier available",
    },
    description:
      "AI-powered skill tracking platform that analyzes student notes, assignments, and transcripts to extract demonstrated technical, soft, and transferable skills, benchmarking them against O*NET occupational requirements.",
    featureList: [
      "AI Coursework Skill Extraction from text, doc, and docx documents",
      "O*NET Career Benchmarking across 230+ occupational profiles",
      "Evidence-backed skill quotes directly from student work",
      "Real-time career readiness scoring and skill gap analysis",
      "Personalized learning roadmaps and course recommendations",
      "Shareable public skills portfolio with verified evidence",
      "Optional on-chain cryptographic skill verification on Base blockchain",
    ],
    screenshot: `${BASE_URL}/og-image.png`,
    author: {
      "@id": `${BASE_URL}/#organization`,
    },
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${BASE_URL}/#faq`,
    mainEntity: FAQS.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  )
}

import type React from "react"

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
    mainEntity: [
      {
        "@type": "Question",
        name: "What is SkillsSync (SkillSync)?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "SkillsSync (often searched as SkillSync or Skills Sync) is an AI-powered skill tracking and career readiness platform designed to turn university coursework, assignments, and projects into verifiable career evidence. It extracts demonstrated skills from student documents and benchmarks them against the U.S. Department of Labor's O*NET occupational database.",
        },
      },
      {
        "@type": "Question",
        name: "How does SkillsSync know what skills I have?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "You upload the documents you already produce — lecture notes, assignments, project reports, or a transcript. SkillsSync's AI engine reads them and extracts the technical, soft, and transferable skills you have demonstrated, quoting exact evidence from your own work so nothing is invented.",
        },
      },
      {
        "@type": "Question",
        name: "Where do the required skills come from on SkillsSync?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "SkillsSync benchmarks your skills against the U.S. Department of Labor's O*NET taxonomy — the authoritative occupational database relied upon by universities, government agencies, and Fortune 500 employers worldwide. You are measured against real labor-market requirements across 230+ occupations, not an AI's subjective opinion.",
        },
      },
      {
        "@type": "Question",
        name: "What file types can I upload to SkillsSync?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Plain text, .doc, and .docx work out of the box with no conversion or PDF gymnastics required. You can drop in coursework, lab reports, capstone write-ups, or an academic transcript, and SkillsSync processes them seamlessly.",
        },
      },
      {
        "@type": "Question",
        name: "How long does a SkillsSync skill analysis take?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Most documents are parsed, analyzed, and benchmarked in under a minute. You receive an instant, ranked skill map showing what skills you currently possess, what skills you lack for your chosen target career, and concrete steps on what to learn next.",
        },
      },
      {
        "@type": "Question",
        name: "Is my coursework and personal data private on SkillsSync?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Your documents remain strictly your property. They are encrypted, stored in private storage, and used solely to generate your personal skill profile. Documents are never made public unless you explicitly enable public portfolio sharing.",
        },
      },
      {
        "@type": "Question",
        name: "Which careers can I target and benchmark on SkillsSync?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "You can benchmark your skills against any occupation in the O*NET taxonomy — including Software Engineering, Data Science, Biomedical Engineering, Agricultural Science, Civil Engineering, Renewable Energy, and over 230 other fields.",
        },
      },
      {
        "@type": "Question",
        name: "Who was SkillsSync built for?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "SkillsSync was originally conceived at Jomo Kenyatta University of Agriculture and Technology (JKUAT) and specifically built for African graduates and university students worldwide to bridge the gap between academic qualifications and industry job market demands.",
        },
      },
    ],
  }

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${BASE_URL}/#howto`,
    name: "How to Turn Coursework Into Industry-Verified Skills with SkillsSync",
    description:
      "A 3-step guide to converting university coursework, notes, and projects into a verified skill map benchmarked against industry job requirements.",
    totalTime: "PT2M",
    step: [
      {
        "@type": "HowToStep",
        position: 1,
        name: "Upload Your Coursework",
        text: "Drop your lecture notes, lab reports, assignments, projects, or university transcript into SkillsSync in plain text, .doc, or .docx format.",
        url: `${BASE_URL}/#services`,
      },
      {
        "@type": "HowToStep",
        position: 2,
        name: "Extract Demonstrated Skills",
        text: "SkillsSync's AI engine extracts your demonstrated technical, soft, and transferable skills with exact evidence quotes cited from your files.",
        url: `${BASE_URL}/#services`,
      },
      {
        "@type": "HowToStep",
        position: 3,
        name: "Benchmark Against O*NET Career Requirements",
        text: "Select your target career path to receive an instant readiness score, discover missing skill gaps, and get personalized recommendations for interview success.",
        url: `${BASE_URL}/#services`,
      },
    ],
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
    </>
  )
}

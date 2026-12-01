import { FAQS } from "@/components/landing/faq-data"
import { CAREER_PATHS } from "@/components/paths/career-paths"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOCIAL, TAGLINE } from "@/lib/seo"

function Script({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

const ORG_ID = `${SITE_URL}/#organization`

/** Site wide entities. Rendered once in the root layout. */
export function JsonLd() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    alternateName: ["SkillsSync", "SkillSync", "Skills Sync"],
    url: SITE_URL,
    logo: { "@type": "ImageObject", "@id": `${SITE_URL}/#logo`, url: `${SITE_URL}/logo.png`, width: 595, height: 118 },
    image: `${SITE_URL}/opengraph-image`,
    description:
      "SkillsSync Global is a career guide. People tell it the role they want and what they already know, and it shows which skills employers ask for, which one to learn first, where to learn it and a practical way to prove it.",
    slogan: TAGLINE,
    foundingLocation: { "@type": "Place", name: "Juja, Kenya (JKUAT)" },
    founder: { "@type": "Person", name: "Eugene", url: "https://codewitheugene.top/" },
    areaServed: ["Kenya", "Africa"],
    sameAs: [SOCIAL.linkedin, SOCIAL.x, SOCIAL.github],
    contactPoint: {
      "@type": "ContactPoint",
      email: "hello@skillssync.xyz",
      url: `${SITE_URL}/contact`,
      contactType: "customer support",
      availableLanguage: ["English"],
    },
  }

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    alternateName: ["SkillsSync", "SkillSync"],
    description: SITE_DESCRIPTION,
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
  }

  const app = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#webapp`,
    name: "SkillsSync",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any modern web browser",
    url: SITE_URL,
    offers: { "@type": "Offer", price: "0", priceCurrency: "KES", category: "Free" },
    description: SITE_DESCRIPTION,
    audience: { "@type": "Audience", audienceType: "Students, recent graduates, working professionals and career changers" },
    featureList: [
      "Pick a target role and add what you already know, such as a degree, courses, work experience or a CV",
      "Gap report comparing your skills with the skills employers ask for in that role",
      "Ranked list of which skill to learn first",
      "Roadmap with a place to learn each skill, a practical task and a work sample to show employers",
      "Progress tracking and reminders",
      "Shareable skills profile",
    ],
    screenshot: `${SITE_URL}/opengraph-image`,
    author: { "@id": ORG_ID },
  }

  return (
    <>
      <Script data={organization} />
      <Script data={website} />
      <Script data={app} />
    </>
  )
}

/** FAQ answers, only on the home page where the FAQ is visible. */
export function FaqJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }}
    />
  )
}

/** The career paths list, for search and answer engines. */
export function CareerPathsJsonLd() {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Career paths in demand",
        url: `${SITE_URL}/paths`,
        numberOfItems: CAREER_PATHS.length,
        itemListElement: CAREER_PATHS.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Occupation",
            name: p.title,
            occupationalCategory: p.industry,
            description: `${p.summary} ${p.whyNow}`,
            skills: p.skills.join(", "),
          },
        })),
      }}
    />
  )
}

/** Breadcrumb trail for an inner page. */
export function BreadcrumbJsonLd({ name, path }: { name: string; path: string }) {
  return (
    <Script
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          { "@type": "ListItem", position: 2, name, item: `${SITE_URL}${path}` },
        ],
      }}
    />
  )
}

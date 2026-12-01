import type { Metadata } from "next"

// One source for search and share copy, following docs/product-direction.md.
export const SITE_URL = "https://www.skillssync.xyz"
export const SITE_NAME = "SkillsSync Global"
export const TAGLINE = "Find the Right Skills for Your Next Role"
export const SITE_DESCRIPTION =
  "Tell SkillsSync the role you want and what you already know. See which skills employers are asking for, which one to learn first, where to learn it and a practical way to show you can do it."
export const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME}. ${TAGLINE}.` }
export const SOCIAL = {
  linkedin: "https://www.linkedin.com/company/skillssyncxyz/",
  x: "https://x.com/skillssyncedu",
  xHandle: "@skillssyncedu",
  github: "https://github.com/CodeWithEugene/SkillsSync",
}

/**
 * Metadata for a public page. Next merges metadata shallowly, so a page that sets openGraph
 * replaces the root one. This rebuilds the full openGraph and twitter blocks for every page.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const fullTitle = `${title} | SkillsSync`
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: SITE_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", site: SOCIAL.xHandle, title: fullTitle, description, images: [OG_IMAGE.url] },
  }
}

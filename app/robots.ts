import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://www.skillssync.xyz"

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/privacy",
          "/auth/login",
          "/auth/register",
          "/p/",
          "/llms.txt",
          "/llms-full.txt",
          "/site.webmanifest",
          "/favicon.svg",
          "/og-image.png",
          "/logo.png",
        ],
        disallow: [
          "/dashboard",
          "/dashboard/",
          "/api/",
          "/compare",
          "/courses",
          "/documents",
          "/evidence",
          "/goals",
          "/insights",
          "/jobs",
          "/profile",
          "/roadmap",
          "/skills",
          "/you",
          "/unsubscribe",
          "/payment-callback",
          "/onboarding",
        ],
      },
      {
        userAgent: [
          "Googlebot",
          "Google-Extended",
          "GPTBot",
          "ChatGPT-User",
          "ClaudeBot",
          "PerplexityBot",
          "Applebot",
          "Bingbot",
          "CCBot",
          "Bytespider",
          "cohere-ai",
        ],
        allow: [
          "/",
          "/privacy",
          "/p/",
          "/llms.txt",
          "/llms-full.txt",
          "/site.webmanifest",
        ],
        disallow: [
          "/api/",
          "/dashboard",
          "/dashboard/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}

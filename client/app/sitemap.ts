import type { MetadataRoute } from "next"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://www.skillssync.xyz"
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/auth/register`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/auth/login`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/paths`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/cookies`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ]

  let publicProfileRoutes: MetadataRoute.Sitemap = []
  try {
    const { createAdminClient } = await import("@server/lib/supabase/admin")
    const admin = createAdminClient()
    const { data: publicGoals } = await admin
      .from("user_goals")
      .select("user_id, updated_at")
      .eq("is_public", true)
      .limit(100)

    if (publicGoals && publicGoals.length > 0) {
      publicProfileRoutes = publicGoals.map((g) => ({
        url: `${baseUrl}/p/${g.user_id}`,
        lastModified: g.updated_at ? new Date(g.updated_at) : now,
        changeFrequency: "weekly",
        priority: 0.7,
      }))
    }
  } catch {
    // If Supabase is unavailable at build time, proceed with static routes
  }

  return [...staticRoutes, ...publicProfileRoutes]
}

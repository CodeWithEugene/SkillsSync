/**
 * Access rules for the private `coursework` bucket.
 *
 * The bucket is private (server/database/012_private_coursework_storage.sql), so files
 * are never reachable by URL alone. Everything here goes through the caller's
 * Supabase session, which means the storage RLS policies — keyed on the
 * `<user_id>/` path prefix — decide what they can touch.
 */

export const COURSEWORK_BUCKET = "coursework"

/** How long a signed download link stays valid. Short: links get shared. */
export const SIGNED_URL_TTL_SECONDS = 60

/**
 * Object key for a new upload: `<user_id>/<timestamp>.<ext>`.
 *
 * The leading user-id folder is what the storage policies match on, so it is
 * load-bearing for access control, not just tidiness.
 */
export function buildCourseworkPath(userId: string, extension: string): string {
  return `${userId}/${Date.now()}.${extension}`
}

/** True when `path` sits inside this user's own folder. */
export function isOwnedBy(path: string, userId: string): boolean {
  return path.startsWith(`${userId}/`)
}

/**
 * Recover an object key from a legacy public/signed URL.
 *
 * Rows created before the private-bucket migration stored a full public URL.
 * Migration 012 backfills them, but this keeps older rows readable if one is
 * ever encountered at runtime.
 */
export function storagePathFromLegacyUrl(value: string | null | undefined): string | null {
  if (!value) return null
  if (!value.includes("://")) return value.replace(/^\/+/, "") || null

  const match = value.match(
    /\/storage\/v1\/object\/(?:public|sign|authenticated)\/coursework\/(.+?)(?:\?|$)/,
  )
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

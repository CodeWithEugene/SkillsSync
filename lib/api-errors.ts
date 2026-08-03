/**
 * Shared helpers so every API route reports the *same* HTTP status code for the
 * same kind of failure.
 *
 * Why this matters: the status code is the machine-readable half of an error.
 * The message tells the user what went wrong; the code tells the browser, the
 * payment provider, and our own logs *what kind* of thing went wrong — whether
 * to retry, whether to re-authenticate, whether it's our fault or theirs.
 *
 * Usage:
 *   return apiError("Course not found.", HTTP.NOT_FOUND)
 */
import { NextResponse } from "next/server"

export const HTTP = {
  /** Malformed or invalid input from the caller. */
  BAD_REQUEST: 400,
  /** Not signed in, or the session expired. */
  UNAUTHORIZED: 401,
  /** Signed in, but this action needs a payment first. */
  PAYMENT_REQUIRED: 402,
  /** Signed in, but not allowed to touch this resource. */
  FORBIDDEN: 403,
  /** The thing being asked for doesn't exist. */
  NOT_FOUND: 404,
  /** The request clashes with current state (duplicate, already done). */
  CONFLICT: 409,
  /** Body/file is bigger than we accept. */
  PAYLOAD_TOO_LARGE: 413,
  /** File type we can't process. */
  UNSUPPORTED_MEDIA_TYPE: 415,
  /** Too many requests — caller should back off. */
  TOO_MANY_REQUESTS: 429,
  /** Our bug. Never the caller's fault. */
  INTERNAL_SERVER_ERROR: 500,
  /** An upstream service (AI, payments, RPC) answered, but badly. */
  BAD_GATEWAY: 502,
  /** An upstream service is unreachable, or we're not configured for it. */
  SERVICE_UNAVAILABLE: 503,
} as const

/** Standard error response shape: `{ error: "message" }` plus a status code. */
export function apiError(
  message: string,
  status: number,
  extra?: Record<string, unknown>,
) {
  return NextResponse.json({ error: message, ...extra }, { status })
}

/**
 * Read a JSON body without throwing. A malformed body is the caller's mistake
 * (400), not a server crash (500) — which is what an unguarded
 * `await request.json()` produces.
 */
export async function readJsonBody<T = Record<string, unknown>>(
  request: Request,
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  let raw: unknown
  try {
    raw = await request.json()
  } catch {
    return {
      ok: false,
      response: apiError("That request wasn't valid JSON.", HTTP.BAD_REQUEST),
    }
  }
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ok: false,
      response: apiError("Request body must be a JSON object.", HTTP.BAD_REQUEST),
    }
  }
  return { ok: true, data: raw as T }
}

// ── Postgres / PostgREST error identification ────────────────────────────────
// Supabase surfaces the underlying database error code, which tells us whether
// a failed query was the caller's fault (404/400/409) or ours (500).

function errorCode(err: unknown): string | undefined {
  if (err && typeof err === "object" && "code" in err) {
    const code = (err as { code?: unknown }).code
    if (typeof code === "string") return code
  }
  return undefined
}

/** PostgREST: `.single()` matched zero rows → the row doesn't exist. → 404 */
export function isNoRowsError(err: unknown): boolean {
  return errorCode(err) === "PGRST116"
}

/** Postgres 23505: unique constraint violated → the row already exists. → 409 */
export function isUniqueViolation(err: unknown): boolean {
  return errorCode(err) === "23505"
}

/** Postgres 23514: CHECK constraint violated → a value isn't allowed. → 400 */
export function isCheckViolation(err: unknown): boolean {
  return errorCode(err) === "23514"
}

/** Postgres 22P02: malformed literal (e.g. "abc" for a uuid column). → 400 */
export function isInvalidInputError(err: unknown): boolean {
  return errorCode(err) === "22P02"
}

// ── Input format guards ──────────────────────────────────────────────────────

export const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const SOC_CODE_RE = /^[0-9]{2}-[0-9]{4}\.[0-9]{2}$/
/** 0x + 64 hex — both an Ethereum tx hash and a bytes32 profile hash. */
export const HASH_32_RE = /^0x[0-9a-fA-F]{64}$/
export const EVM_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/

export function isUuid(value: unknown): boolean {
  return typeof value === "string" && UUID_RE.test(value)
}

// ── Upstream (AI / RPC / payments) failure classification ────────────────────

/**
 * Decide the right status for a thrown upstream error.
 *
 *   429 — we hit a rate limit or quota; the caller should wait and retry.
 *   503 — we couldn't reach the service at all, or it isn't configured.
 *   502 — we reached it and it answered with something unusable.
 *
 * All three say "not the caller's fault, and not a bug in our code" — which is
 * exactly what a blanket 500 fails to communicate.
 */
export function upstreamStatus(err: unknown): number {
  const message = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase()

  if (
    message.includes("rate limit") ||
    message.includes("quota") ||
    message.includes("too many requests") ||
    message.includes("429") ||
    message.includes("resource_exhausted")
  ) {
    return HTTP.TOO_MANY_REQUESTS
  }

  if (
    message.includes("is not set") ||
    message.includes("missing") ||
    message.includes("api key") ||
    message.includes("enotfound") ||
    message.includes("econnrefused") ||
    message.includes("etimedout") ||
    message.includes("timeout") ||
    message.includes("fetch failed") ||
    message.includes("network")
  ) {
    return HTTP.SERVICE_UNAVAILABLE
  }

  return HTTP.BAD_GATEWAY
}

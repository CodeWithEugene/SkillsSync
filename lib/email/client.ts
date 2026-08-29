import { chmodSync, readFileSync, writeFileSync } from "fs"
import { homedir } from "os"
import { join } from "path"

export type BrevoAuth = { header: "api-key" | "Authorization"; value: string }

const CRED_PATH = join(homedir(), ".brevo", "credentials.json")
const OAUTH_REFRESH = "https://oauth-cli.brevo.com/refresh"
const SKEW_MS = 60_000
const CHROME_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36"

type CliAuth = {
  kind?: string
  apiKey?: string
  accessToken?: string
  refreshToken?: string
  expiresAt?: number
  tokenType?: string
  scope?: string
}

type CliCreds = {
  auth?: CliAuth
  accountEmail?: string
  organizationId?: string
  userId?: string
  apps?: unknown
}

function readCliCreds(): CliCreds {
  try {
    return JSON.parse(readFileSync(CRED_PATH, "utf8")) as CliCreds
  } catch {
    return {}
  }
}

function writeCliCreds(creds: CliCreds) {
  writeFileSync(CRED_PATH, JSON.stringify(creds, null, 2), { mode: 0o600 })
  try {
    chmodSync(CRED_PATH, 0o600)
  } catch {
    // Best-effort on platforms that reject chmod.
  }
}

let refreshInFlight: Promise<string | null> | null = null

async function refreshOauthToken(refreshToken: string): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight
  refreshInFlight = (async () => {
    const res = await fetch(OAUTH_REFRESH, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": CHROME_UA,
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      signal: AbortSignal.timeout(15_000),
    })
    if (!res.ok) return null
    const body = (await res.json()) as {
      access_token?: string
      refresh_token?: string
      expires_in?: number
      token_type?: string
      scope?: string
    }
    if (!body.access_token || typeof body.expires_in !== "number" || body.expires_in <= 0) {
      return null
    }
    const creds = readCliCreds()
    creds.auth = {
      ...creds.auth,
      kind: "oauth",
      accessToken: body.access_token,
      refreshToken: body.refresh_token || refreshToken,
      expiresAt: Date.now() + body.expires_in * 1000,
      tokenType: body.token_type || "Bearer",
      scope: body.scope ?? creds.auth?.scope,
    }
    writeCliCreds(creds)
    return body.access_token
  })().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function resolveAuth(): Promise<BrevoAuth> {
  const key = process.env.BREVO_API_KEY?.trim()
  if (key) return { header: "api-key", value: key }

  const auth = readCliCreds().auth
  if (auth?.kind === "api-key" && auth.apiKey) {
    return { header: "api-key", value: auth.apiKey }
  }

  const refreshToken = auth?.refreshToken
  const access = auth?.accessToken
  const expiresAt = auth?.expiresAt ?? 0
  const stale = !access || expiresAt < Date.now() + SKEW_MS
  if (refreshToken && stale) {
    const next = await refreshOauthToken(refreshToken)
    if (next) return { header: "Authorization", value: `Bearer ${next}` }
    throw new Error(
      "Brevo login expired. Set BREVO_API_KEY in .env.local, or run `brevo login` again.",
    )
  }
  if (access) return { header: "Authorization", value: `Bearer ${access}` }

  throw new Error(
    "Missing Brevo credentials. Set BREVO_API_KEY in .env.local (and Vercel), or run `brevo login`.",
  )
}

export async function brevoHeaders(extra: Record<string, string> = {}) {
  const auth = await resolveAuth()
  return {
    accept: "application/json",
    "content-type": "application/json",
    "User-Agent": CHROME_UA,
    [auth.header]: auth.value,
    ...extra,
  }
}

export async function brevoFetch(path: string, init: RequestInit = {}) {
  const send = async () =>
    fetch(`https://api.brevo.com/v3${path}`, {
      ...init,
      headers: { ...(await brevoHeaders()), ...(init.headers as Record<string, string> | undefined) },
    })

  let res = await send()
  if (res.status === 401) {
    const refreshToken = readCliCreds().auth?.refreshToken
    if (refreshToken && !process.env.BREVO_API_KEY?.trim()) {
      const next = await refreshOauthToken(refreshToken)
      if (next) res = await send()
    }
  }

  const text = await res.text()
  let json: unknown = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = { raw: text }
  }
  if (!res.ok) {
    const msg =
      typeof json === "object" && json && "message" in json
        ? String((json as { message: unknown }).message)
        : text.slice(0, 400)
    throw new Error(`Brevo ${path} ${res.status}: ${msg}`)
  }
  return json
}

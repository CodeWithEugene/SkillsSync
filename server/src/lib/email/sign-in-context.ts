export type SignInContext = {
  location?: string
  device?: string
  browser?: string
}

function header(headers: Headers, name: string) {
  return headers.get(name)?.trim() || ""
}

function decodeValue(value: string) {
  try {
    return decodeURIComponent(value.replace(/\+/g, " ")).trim()
  } catch {
    return value.trim()
  }
}

function countryName(code: string) {
  if (!/^[a-z]{2}$/i.test(code) || /^XX|T1|A1|A2$/i.test(code)) return ""
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) || ""
  } catch {
    return code.toUpperCase()
  }
}

export function isPrivateIp(ip: string) {
  const value = ip.replace(/^\[|\]$/g, "").trim()
  if (!value) return true
  if (value === "::1" || value.startsWith("fe80:") || /^f[cd]/i.test(value)) return true
  if (value.includes(":")) return false
  const parts = value.split(".").map(Number)
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true
  const [a, b] = parts
  if (a === 10 || a === 127) return true
  if (a === 192 && b === 168) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 169 && b === 254) return true
  return a === 0 || a >= 224
}

export function clientIpFromHeaders(headers: Headers) {
  const preferred =
    header(headers, "cf-connecting-ip") ||
    header(headers, "true-client-ip")
  if (preferred) {
    const ip = preferred.split(",")[0]!.trim()
    if (ip && !isPrivateIp(ip)) return ip
  }
  const forwarded = header(headers, "x-forwarded-for")
  for (const part of forwarded.split(",")) {
    const ip = part.trim()
    if (ip && !isPrivateIp(ip)) return ip
  }
  const real = header(headers, "x-real-ip")
  if (real && !isPrivateIp(real)) return real
  return ""
}

export function formatLocation(city: string, country: string) {
  const place = city.trim()
  const nation = country.trim()
  if (place && nation) return `${place}, ${nation}`
  return place || nation
}

function edgeLocation(headers: Headers) {
  return formatLocation(
    decodeValue(header(headers, "x-vercel-ip-city") || header(headers, "cf-ipcity")),
    countryName(header(headers, "x-vercel-ip-country") || header(headers, "cf-ipcountry")),
  )
}

function behindCloudflare(headers: Headers) {
  return Boolean(header(headers, "cf-connecting-ip") || header(headers, "cf-ray"))
}

type GeoPlace = { city: string; country: string }

async function lookupIpPlace(ip: string): Promise<GeoPlace | null> {
  if (!ip || isPrivateIp(ip)) return null
  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,city,country,country_code`,
      {
        signal: AbortSignal.timeout(2500),
        headers: { accept: "application/json" },
      },
    )
    if (!res.ok) return null
    const data = (await res.json()) as {
      success?: boolean
      city?: string
      country?: string
      country_code?: string
    }
    if (data.success === false) return null
    const city = typeof data.city === "string" ? data.city.trim() : ""
    const country =
      (typeof data.country === "string" && data.country.trim()) ||
      countryName(typeof data.country_code === "string" ? data.country_code : "")
    if (!city && !country) return null
    return { city, country }
  } catch {
    return null
  }
}

/** City/country of the visitor, not the CDN edge that forwarded the request. */
export async function resolveLocation(headers: Headers) {
  const ip = clientIpFromHeaders(headers)
  const lookedUp = await lookupIpPlace(ip)
  if (lookedUp) return formatLocation(lookedUp.city, lookedUp.country)

  const country = countryName(header(headers, "cf-ipcountry"))
  if (behindCloudflare(headers)) return country

  return edgeLocation(headers)
}

function stripQuotes(value: string) {
  return value.replace(/^"+|"+$/g, "").trim()
}

export function parseBrowser(ua: string, chUa = "") {
  const brands = [...chUa.matchAll(/"([^"]+)";v="([\d.]+)"/g)]
  const brand = brands.find(
    ([, name]) => name !== "Chromium" && !/not.?a.?brand/i.test(name),
  )
  if (brand) return `${brand[1]} ${brand[2]}`.trim()

  const rules: Array<[RegExp, string]> = [
    [/Edg(?:e|A|iOS)?\/([\d.]+)/, "Edge"],
    [/OPR\/([\d.]+)/, "Opera"],
    [/Firefox\/([\d.]+)/, "Firefox"],
    [/Chrome\/([\d.]+)/, "Chrome"],
    [/Version\/([\d.]+).*Safari/, "Safari"],
    [/Safari\/([\d.]+)/, "Safari"],
  ]
  for (const [re, name] of rules) {
    if (name === "Chrome" && /Edg|OPR\//.test(ua)) continue
    const match = ua.match(re)
    if (match) return `${name} ${match[1].split(".")[0]}`
  }
  return ""
}

export function parseDevice(ua: string, headers: Headers) {
  const model = stripQuotes(header(headers, "sec-ch-ua-model"))
  if (model) return model
  const platform = stripQuotes(header(headers, "sec-ch-ua-platform"))
  if (/iPad/.test(ua)) return "iPad"
  if (/iPhone/.test(ua)) return "iPhone"
  if (/Android/i.test(ua)) {
    const android = ua.match(/Android [^;]*; ([^)]+)\)/i)
    const label = android?.[1]?.replace(/^wv;?\s*/i, "").trim()
    if (label && label !== "K") return label
    return "Android phone"
  }
  if (/Macintosh|Mac OS X/.test(ua) || platform === "macOS") return "Mac"
  if (/Windows/.test(ua) || platform === "Windows") return "Windows PC"
  if (/CrOS/.test(ua) || platform === "Chrome OS") return "Chromebook"
  if (/Linux/.test(ua) || platform === "Linux") return "Linux"
  return platform
}

export async function signInContextFromHeaders(headers: Headers): Promise<SignInContext> {
  const ua = header(headers, "user-agent")
  const location = await resolveLocation(headers)
  const device = parseDevice(ua, headers)
  const browser = parseBrowser(ua, header(headers, "sec-ch-ua"))
  return {
    ...(location ? { location } : {}),
    ...(device ? { device } : {}),
    ...(browser ? { browser } : {}),
  }
}

export function signInContextFromRequest(request: Request): Promise<SignInContext> {
  return signInContextFromHeaders(request.headers)
}

import { chromium } from "playwright"

const WALLET = "0xde065599050c582E573c6C96a2E4372B41EB71d1"
const results = []

async function tryFaucet(name, url, fn) {
  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage()
  page.setDefaultTimeout(45000)
  try {
    console.log(`\n=== ${name} ===`)
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 })
    const out = await fn(page)
    results.push({ name, url, ...out })
    console.log(JSON.stringify(out, null, 2))
  } catch (e) {
    const msg = (e.message || String(e)).slice(0, 300)
    results.push({ name, url, ok: false, error: msg })
    console.log("ERROR:", msg)
  } finally {
    await browser.close()
  }
}

await tryFaucet("Alchemy Base Sepolia", "https://www.alchemy.com/faucets/base-sepolia", async (page) => {
  const input = page
    .locator('input[placeholder*="wallet" i], input[placeholder*="address" i], input[type="text"]')
    .first()
  await input.waitFor({ state: "visible", timeout: 15000 })
  await input.fill(WALLET)
  const btn = page.getByRole("button", { name: /send|request|claim/i }).first()
  await btn.click()
  await page.waitForTimeout(8000)
  const body = await page.locator("body").innerText()
  const success = /sent|success|queued|submitted|transaction|received|claim/i.test(body)
  const fail = /not eligible|error|failed|mainnet|insufficient|reputation|denied|limit|already/i.test(body)
  return { ok: success && !fail, snippet: body.replace(/\s+/g, " ").slice(0, 500) }
})

await tryFaucet("QuickNode Base Sepolia", "https://faucet.quicknode.com/base/sepolia", async (page) => {
  await page.waitForTimeout(3000)
  const input = page.locator("input").first()
  if (await input.count()) await input.fill(WALLET)
  const btn = page.getByRole("button", { name: /continue|send|request|claim|submit/i }).first()
  if (await btn.count()) await btn.click().catch(() => {})
  await page.waitForTimeout(8000)
  const body = await page.locator("body").innerText()
  return {
    ok: /success|sent|queued|submitted|transaction hash/i.test(body),
    snippet: body.replace(/\s+/g, " ").slice(0, 500),
  }
})

await tryFaucet("Superchain Faucet", "https://console.optimism.io/faucet", async (page) => {
  await page.waitForTimeout(3000)
  const input = page.locator('input[placeholder*="0x" i], input[type="text"]').first()
  if (await input.count()) await input.fill(WALLET)
  const base = page.getByText(/base sepolia/i).first()
  if (await base.count()) await base.click().catch(() => {})
  const btn = page.getByRole("button", { name: /request|claim|send|submit|get/i }).first()
  if (await btn.count()) await btn.click().catch(() => {})
  await page.waitForTimeout(8000)
  const body = await page.locator("body").innerText()
  return {
    ok: /success|sent|queued|submitted|transaction|funded/i.test(body),
    snippet: body.replace(/\s+/g, " ").slice(0, 500),
  }
})

await tryFaucet("Chainlink Base Sepolia", "https://faucets.chain.link/base-sepolia", async (page) => {
  await page.waitForTimeout(5000)
  const body = await page.locator("body").innerText()
  return {
    ok: false,
    note: "Requires wallet connect (MetaMask)",
    snippet: body.replace(/\s+/g, " ").slice(0, 400),
  }
})

await tryFaucet("LearnWeb3 Faucet", "https://learnweb3.io/faucets", async (page) => {
  await page.waitForTimeout(3000)
  const base = page.getByText(/base sepolia/i).first()
  if (await base.count()) await base.click().catch(() => {})
  const input = page.locator('input[placeholder*="0x" i], input[type="text"]').first()
  if (await input.count()) await input.fill(WALLET)
  const btn = page.getByRole("button", { name: /request|claim|send|submit|get/i }).first()
  if (await btn.count()) await btn.click().catch(() => {})
  await page.waitForTimeout(8000)
  const body = await page.locator("body").innerText()
  return {
    ok: /success|sent|queued|submitted|transaction|funded|claimed/i.test(body),
    snippet: body.replace(/\s+/g, " ").slice(0, 500),
  }
})

await tryFaucet("Bware Base Sepolia", "https://bwarelabs.com/faucets/base-sepolia", async (page) => {
  await page.waitForTimeout(3000)
  const input = page.locator('input[placeholder*="0x" i], input[type="text"]').first()
  if (await input.count()) await input.fill(WALLET)
  const btn = page.getByRole("button", { name: /request|claim|send|submit|get/i }).first()
  if (await btn.count()) await btn.click().catch(() => {})
  await page.waitForTimeout(8000)
  const body = await page.locator("body").innerText()
  return {
    ok: /success|sent|queued|submitted|transaction|funded/i.test(body),
    snippet: body.replace(/\s+/g, " ").slice(0, 500),
  }
})

await tryFaucet("thirdweb Faucet", "https://thirdweb.com/base-sepolia-testnet/faucet", async (page) => {
  await page.waitForTimeout(5000)
  const input = page.locator('input[placeholder*="0x" i], input[type="text"]').first()
  if (await input.count()) await input.fill(WALLET)
  const btn = page.getByRole("button", { name: /request|claim|send|submit|get/i }).first()
  if (await btn.count()) await btn.click().catch(() => {})
  await page.waitForTimeout(8000)
  const body = await page.locator("body").innerText()
  return {
    ok: /success|sent|queued|submitted|transaction|funded/i.test(body),
    snippet: body.replace(/\s+/g, " ").slice(0, 500),
  }
})

await tryFaucet(
  "Chainstack Faucet",
  "https://faucet.chainstack.com/base-sepolia-testnet-faucet",
  async (page) => {
    await page.waitForTimeout(3000)
    const input = page.locator('input[placeholder*="0x" i], input[type="text"]').first()
    if (await input.count()) await input.fill(WALLET)
    const btn = page.getByRole("button", { name: /request|claim|send|submit|get/i }).first()
    if (await btn.count()) await btn.click().catch(() => {})
    await page.waitForTimeout(8000)
    const body = await page.locator("body").innerText()
    return {
      ok: /success|sent|queued|submitted|transaction|funded/i.test(body),
      snippet: body.replace(/\s+/g, " ").slice(0, 500),
    }
  },
)

console.log("\n=== SUMMARY ===")
for (const r of results) {
  console.log(
    `${r.ok ? "OK" : "FAIL"} ${r.name}: ${r.ok ? "possible success" : r.note || r.error || (r.snippet || "").slice(0, 120)}`,
  )
}

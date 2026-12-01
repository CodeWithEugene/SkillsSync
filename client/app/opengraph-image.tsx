import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { TAGLINE } from "@/lib/seo"

export const alt = `SkillsSync Global. ${TAGLINE}.`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Share card for every page. Built at request time so the copy stays in sync with lib/seo.ts.
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), "public/logo.png"))
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#000", color: "#fff" }}>
        <img src={logoSrc} width={476} height={94} alt="" />
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 980 }}>{`${TAGLINE}.`}</div>
          <div style={{ fontSize: 32, lineHeight: 1.35, color: "rgba(255,255,255,0.72)", maxWidth: 1000 }}>
            See what employers ask for, which skill to learn first, where to learn it and how to show you can do it.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 26, color: "#0190fe", fontWeight: 600 }}>
          <div style={{ width: 48, height: 6, borderRadius: 3, background: "#0190fe" }} />
          skillssync.xyz
        </div>
      </div>
    ),
    size,
  )
}

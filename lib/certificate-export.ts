import { toBlob } from "html-to-image"
import { CERTIFICATE_HEIGHT, CERTIFICATE_WIDTH } from "@/lib/certificate-dimensions"

const CERTIFICATE_LOGO = "/logo.png"
export const CERTIFICATE_FONT_URL =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap"

export async function loadCertificateFonts(): Promise<void> {
  if (typeof document === "undefined") return

  if (!document.querySelector(`link[href="${CERTIFICATE_FONT_URL}"]`)) {
    await new Promise<void>((resolve, reject) => {
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = CERTIFICATE_FONT_URL
      link.onload = () => resolve()
      link.onerror = () => reject(new Error("Failed to load certificate fonts"))
      document.head.appendChild(link)
    })
  }

  if ("fonts" in document) {
    await Promise.all([
      document.fonts.load('600 42px "Playfair Display"'),
      document.fonts.load('500 13px "Playfair Display"'),
    ])
    await document.fonts.ready
  }
}

async function preloadImage(src: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve()
    img.onerror = () => reject(new Error(`Failed to preload ${src}`))
    img.src = src
  })
}

async function waitForFonts(): Promise<void> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready
  }
}

/** Export a certificate DOM node to PNG with reliable cross-browser download. */
export async function exportCertificatePng(
  node: HTMLElement,
  filename: string,
): Promise<void> {
  await preloadImage(CERTIFICATE_LOGO)
  await loadCertificateFonts()
  await waitForFonts()

  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))

  const blob = await toBlob(node, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: "#fbf8f1",
    width: CERTIFICATE_WIDTH,
    height: CERTIFICATE_HEIGHT,
    fetchRequestInit: { mode: "cors" },
    filter: (element) => {
      if (!(element instanceof HTMLElement)) return true
      return element.dataset.exportExclude !== "true"
    },
  })

  if (!blob) {
    throw new Error("Certificate export produced an empty image")
  }

  const url = URL.createObjectURL(blob)
  try {
    const link = document.createElement("a")
    link.download = filename.endsWith(".png") ? filename : `${filename}.png`
    link.href = url
    link.rel = "noopener"
    document.body.appendChild(link)
    link.click()
    link.remove()
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Open the full certificate page and trigger the browser print / Save-as-PDF dialog. */
export function openCertificatePrintView(): void {
  window.open("/skills/certificate?print=1", "_blank", "noopener,noreferrer")
}

/** Trigger print on the current certificate page (after content is ready). */
export function triggerCertificatePrint(): void {
  window.print()
}

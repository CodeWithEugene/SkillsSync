"use client"

import { useEffect, useRef } from "react"

const SCALE = 0.25 // draw at quarter resolution; CSS upscaling gives the soft glow for free
const TILT = -0.45 // radians, leans the ribbon up toward the top right like the reference
// amp, width and offset are fractions of the panel height so the bands cover the whole section
const BANDS = [
  { amp: 0.045, freq: 0.0025, speed: 0.7, width: 0.22, offset: -0.55, alpha: 0.28 },
  { amp: 0.055, freq: 0.002, speed: -0.5, width: 0.28, offset: -0.2, alpha: 0.35 },
  { amp: 0.05, freq: 0.003, speed: 0.8, width: 0.2, offset: 0.1, alpha: 0.4 },
  { amp: 0.055, freq: 0.0022, speed: -0.6, width: 0.26, offset: 0.4, alpha: 0.3 },
  { amp: 0.045, freq: 0.0028, speed: 0.55, width: 0.22, offset: 0.7, alpha: 0.22 },
]

// Animated blue light ribbon behind the hero that bends toward the pointer.
export function HeroWave({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext("2d")
    if (!canvas || !host || !ctx) return

    const blue = getComputedStyle(canvas).getPropertyValue("--color-brand-blue").trim() || "#0190fe"
    const still = matchMedia("(prefers-reduced-motion: reduce)")
    const pointer = { x: 0, y: 0, target: 0, pull: 0 }
    let w = 0, h = 0, frame = 0, visible = true

    function resize() {
      const rect = host!.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas!.width = Math.max(1, Math.round(w * SCALE))
      canvas!.height = Math.max(1, Math.round(h * SCALE))
    }

    function draw(time: number) {
      const t = time / 1000
      pointer.pull = still.matches ? pointer.target : pointer.pull + (pointer.target - pointer.pull) * 0.06
      ctx!.setTransform(SCALE, 0, 0, SCALE, 0, 0)
      ctx!.clearRect(0, 0, w, h)
      ctx!.globalCompositeOperation = "source-over"

      // Work in a rotated frame so the ribbon runs diagonally across the section.
      const cx = w * 0.5, cy = h * 0.5
      const cos = Math.cos(-TILT), sin = Math.sin(-TILT)
      const px = (pointer.x - cx) * cos - (pointer.y - cy) * sin
      const py = (pointer.x - cx) * sin + (pointer.y - cy) * cos
      const reach = Math.max(w, h) * 0.14
      const span = Math.hypot(w, h)

      ctx!.translate(cx, cy)
      ctx!.rotate(TILT)
      for (const band of BANDS) {
        const top: number[] = [], bottom: number[] = []
        for (let x = -span; x <= span; x += 16) {
          const amp = band.amp * h, offset = band.offset * h
          const wave = Math.sin(x * band.freq + t * band.speed) * amp + Math.sin(x * band.freq * 2.3 - t * band.speed * 0.7) * amp * 0.35
          // Ripple only the stretch of band under the pointer; it adds to the wave so everything keeps moving.
          const dist = Math.hypot(x - px, offset + wave - py)
          const near = Math.exp(-((dist / reach) ** 2)) * pointer.pull
          const y = offset + wave + Math.sin(dist * 0.035 - t * 5) * h * 0.035 * near
          const half = band.width * h * 0.5 * (0.8 + 0.2 * Math.sin(x * 0.003 + t * 0.4)) * (1 + near * 0.25)
          top.push(x, y - half)
          bottom.push(x, y + half)
        }
        const grad = ctx!.createLinearGradient(-span, 0, span, 0)
        grad.addColorStop(0, blue)
        grad.addColorStop(0.6, "#3aa6ff")
        grad.addColorStop(1, blue)
        ctx!.globalAlpha = band.alpha
        ctx!.fillStyle = grad
        ctx!.beginPath()
        ctx!.moveTo(top[0], top[1])
        for (let i = 2; i < top.length; i += 2) ctx!.lineTo(top[i], top[i + 1])
        for (let i = bottom.length - 2; i >= 0; i -= 2) ctx!.lineTo(bottom[i], bottom[i + 1])
        ctx!.closePath()
        ctx!.fill()
      }

      if (!still.matches && visible) frame = requestAnimationFrame(draw)
    }

    function restart() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    }

    function move(e: PointerEvent) {
      const rect = host!.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.target = 1
      if (still.matches) restart()
    }

    function leave() {
      pointer.target = 0
      if (still.matches) restart()
    }

    const sizeObserver = new ResizeObserver(() => { resize(); restart() })
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) restart()
    })
    sizeObserver.observe(host)
    viewObserver.observe(host)
    host.addEventListener("pointermove", move)
    host.addEventListener("pointerleave", leave)
    still.addEventListener("change", restart)

    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      viewObserver.disconnect()
      host.removeEventListener("pointermove", move)
      host.removeEventListener("pointerleave", leave)
      still.removeEventListener("change", restart)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className={className} />
}

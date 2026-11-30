import { fileURLToPath } from "url"
import { dirname, join } from "path"

// The repo root, so Turbopack can compile the backend code imported from ../server.
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..")

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  turbopack: {
    root: repoRoot,
  },
  outputFileTracingRoot: repoRoot,
}

export default nextConfig

import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  resolve: {
    alias: {
      '@server': path.resolve(__dirname, '../server/src'),
      '@': path.resolve(__dirname),
    },
  },
  test: {
    environment: 'node',
    globals: false,
  },
})

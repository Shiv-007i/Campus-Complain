import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    // Same alias as src/aliases.js: '@/' is the client's src folder (D-022).
    alias: { '@': fileURLToPath(new URL('../client/src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    env: { NODE_ENV: 'test' },
  },
})

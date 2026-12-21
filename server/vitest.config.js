import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

import { TEST_ENV } from './src/test/testEnv.js'

export default defineConfig({
  resolve: {
    // Same alias as src/aliases.js: '@/' is the client's src folder (D-022).
    alias: { '@': fileURLToPath(new URL('../client/src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    env: TEST_ENV,
    globalSetup: './src/test/globalSetup.js',
    // Test files share one database, so they run one after another.
    fileParallelism: false,
    hookTimeout: 60_000,
    testTimeout: 20_000,
  },
})

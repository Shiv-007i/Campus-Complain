/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Vite needs an absolute path here; a relative alias is not resolved (README §15: `@/` = src/).
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Libraries change less often than our code, so they get their own cached chunk
        // and keep the app chunk under Vite's 500 kB warning.
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/,
            },
            {
              name: 'data',
              test: /node_modules[\\/](zod|@tanstack|axios|react-hook-form|@hookform)[\\/]/,
            },
            { name: 'vendor', test: /node_modules[\\/].*\.m?js$/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    // Testing Library's automatic cleanup relies on test globals.
    globals: true,
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
})

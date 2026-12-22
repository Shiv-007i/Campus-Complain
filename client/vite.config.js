/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const API_SERVER = 'http://localhost:4000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Vite needs an absolute path here; a relative alias is not resolved (README §15: `@/` = src/).
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // The API and its photos share the website's address, so the login cookie and
    // /uploads links work without CORS. Hosting does the same with rewrites (Phase 5).
    proxy: { '/api': API_SERVER, '/uploads': API_SERVER },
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
            // Everything else, minus the chart library: only the analytics page needs that,
            // so it stays out of what every student downloads.
            {
              name: 'vendor',
              test: /node_modules[\\/](clsx|date-fns|date-fns-tz|gsap|@gsap|lucide-react)[\\/]/,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    // Testing Library's automatic cleanup relies on test globals.
    globals: true,
    // Tests always use the mock API, whatever the developer's own .env says.
    env: { VITE_USE_MOCK: 'true', VITE_DEMO_MODE: 'true' },
    setupFiles: './src/test/setup.js',
    include: ['src/**/*.test.{js,jsx}'],
  },
})

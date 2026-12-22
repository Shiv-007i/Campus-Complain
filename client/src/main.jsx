import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { AppProviders } from '@/app/providers.jsx'
import CursorCircle from '@/components/motion/CursorCircle.jsx'
import { router } from '@/app/router.jsx'
// Self-hosted fonts (README §9.1, §14.3): Fraunces with its optical-size axis,
// Public Sans for UI text, IBM Plex Mono for codes and timestamps.
import '@fontsource-variable/fraunces/opsz.css'
import '@fontsource-variable/public-sans'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import '@/styles/theme.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
      <CursorCircle />
    </AppProviders>
  </StrictMode>,
)

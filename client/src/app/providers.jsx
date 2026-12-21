import { useSmoothScroll } from '@/components/motion/useSmoothScroll.js'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ToastProvider from '@/components/ui/ToastProvider.jsx'

// Created once at module scope, so every render shares the same cache.
const queryClient = new QueryClient()

/** App-wide providers. The router sits inside these (see main.jsx). */
export function AppProviders({ children }) {
  useSmoothScroll()
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
}

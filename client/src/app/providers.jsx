import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Created once at module scope, so every render shares the same cache.
const queryClient = new QueryClient()

/** App-wide providers. The router sits inside these (see main.jsx). */
export function AppProviders({ children }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}

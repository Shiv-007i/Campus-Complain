import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ToastProvider from '@/components/ui/ToastProvider.jsx'
import { queryKeys } from '@/hooks/queryKeys.js'
import { clearToken } from '@/services/http.js'

// Created once at module scope, so every render shares the same cache.
const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: signOutOn401 }),
  mutationCache: new MutationCache({ onError: signOutOn401 }),
  defaultOptions: {
    queries: {
      // A refusal (401, 403, 404…) will not change by asking again; a lost connection might.
      retry: (failures, error) => !(error?.status >= 400 && error.status < 500) && failures < 2,
    },
  },
})

/** A session can end while a page is open; forgetting the user sends them to the login page. */
function signOutOn401(error) {
  if (error?.status !== 401) return
  clearToken()
  queryClient.setQueryData(queryKeys.me, null)
}

/** App-wide providers. The router sits inside these (see main.jsx). */
export function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
}

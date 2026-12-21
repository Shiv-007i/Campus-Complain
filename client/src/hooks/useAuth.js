import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import { fetchMe, login as loginApi, logout as logoutApi } from '@/services/api/auth.js'
import { clearToken, getToken, resetMockDemoData } from '@/services/http.js'

export function useAuth() {
  const queryClient = useQueryClient()
  const hasToken = Boolean(getToken())

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await fetchMe()
      } catch (err) {
        if (err?.status === 401) clearToken()
        throw err
      }
    },
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const loginMutation = useMutation({
    mutationFn: loginApi,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.me, data.user)
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'auth' })
    },
  })

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSuccess: () => {
      queryClient.clear()
    },
  })

  const resetDemoData = async () => {
    await resetMockDemoData()
    clearToken()
    queryClient.clear()
  }

  return {
    user: hasToken ? (meQuery.data ?? null) : null,
    isLoading: hasToken && meQuery.isLoading,
    isAuthenticated: Boolean(hasToken && meQuery.data),
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    logout: logoutMutation.mutateAsync,
    resetDemoData,
  }
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import { fetchMe, login as loginApi, logout as logoutApi } from '@/services/api/auth.js'
import { clearToken, getToken, resetMockDemoData } from '@/services/http.js'

export function useAuth() {
  const queryClient = useQueryClient()
  // Set at login and removed at logout. With the real server it is only a marker that a
  // session may exist; the httpOnly cookie, which JavaScript cannot read, is the proof.
  const mayHaveSession = Boolean(getToken())

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      try {
        return await fetchMe()
      } catch (err) {
        if (err?.status !== 401) throw err
        clearToken()
        return null // signed out: an answer, not an error
      }
    },
    enabled: mayHaveSession,
    retry: false,
    staleTime: 5 * 60 * 1000,
    // Another tab may have signed in as someone else: one browser holds one session.
    refetchOnWindowFocus: 'always',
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
      queryClient.setQueryData(queryKeys.me, null)
    },
  })

  const resetDemoData = async () => {
    await resetMockDemoData()
    clearToken()
    queryClient.clear()
  }

  return {
    user: mayHaveSession ? (meQuery.data ?? null) : null,
    isLoading: mayHaveSession && meQuery.isLoading,
    // The server could not say who this is (not the same as being signed out).
    checkError: mayHaveSession && !meQuery.data ? meQuery.error : null,
    checkAgain: meQuery.refetch,
    isAuthenticated: Boolean(mayHaveSession && meQuery.data),
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    logout: logoutMutation.mutateAsync,
    resetDemoData,
  }
}

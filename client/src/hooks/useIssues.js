import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { OPEN_PAGE_REFRESH_MS } from '@/hooks/refresh.js'
import { queryKeys } from '@/hooks/queryKeys.js'
import {
  ackEscalation,
  addComment,
  changePriority,
  createIssue,
  editIssue,
  escalateIssue,
  getEscalationEligibility,
  getIssue,
  getSimilarIssues,
  listIssues,
  toggleMeToo,
  transitionIssue,
} from '@/services/api/issues.js'

function invalidateIssueViews(queryClient, codeOrId) {
  queryClient.invalidateQueries({ queryKey: ['issues', 'list'] })
  queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
  queryClient.invalidateQueries({ queryKey: queryKeys.staff })
  if (codeOrId) {
    queryClient.invalidateQueries({ queryKey: queryKeys.issue(codeOrId) })
    queryClient.invalidateQueries({ queryKey: queryKeys.escalationEligibility(codeOrId) })
  }
}

export function useIssues(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.issues(params),
    queryFn: () => listIssues(params),
    refetchInterval: OPEN_PAGE_REFRESH_MS,
    ...options,
  })
}

export function useSimilarIssues(categoryId, roomId) {
  return useQuery({
    queryKey: queryKeys.similarIssues(categoryId, roomId),
    queryFn: () => getSimilarIssues({ categoryId, roomId }),
    enabled: Boolean(categoryId && roomId),
  })
}

export function useIssue(codeOrId) {
  return useQuery({
    queryKey: queryKeys.issue(codeOrId),
    queryFn: () => getIssue(codeOrId),
    refetchInterval: OPEN_PAGE_REFRESH_MS,
    enabled: Boolean(codeOrId),
  })
}

export function useEscalationEligibility(codeOrId, enabled = true) {
  return useQuery({
    queryKey: queryKeys.escalationEligibility(codeOrId),
    queryFn: () => getEscalationEligibility(codeOrId),
    enabled: Boolean(codeOrId && enabled),
  })
}

export function useCreateIssue() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createIssue,
    onSuccess: (created) => invalidateIssueViews(queryClient, created?.code),
  })
}

export function useEditIssue(codeOrId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (patch) => editIssue(codeOrId, patch),
    onSuccess: () => invalidateIssueViews(queryClient, codeOrId),
  })
}

export function useTransitionIssue(codeOrId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => transitionIssue(codeOrId, payload),
    // After a refusal too: someone else may have changed the issue a moment before.
    onSettled: () => invalidateIssueViews(queryClient, codeOrId),
  })
}

export function useChangePriority(codeOrId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => changePriority(codeOrId, payload),
    onSuccess: () => invalidateIssueViews(queryClient, codeOrId),
  })
}

export function useEscalateIssue(codeOrId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload) => escalateIssue(codeOrId, payload),
    onSuccess: () => invalidateIssueViews(queryClient, codeOrId),
  })
}

export function useAckEscalation(codeOrId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ escId, ...answer }) => ackEscalation(codeOrId, escId, answer),
    onSuccess: () => invalidateIssueViews(queryClient, codeOrId),
  })
}

export function useAddComment(codeOrId) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body) => addComment(codeOrId, body),
    onSuccess: () => invalidateIssueViews(queryClient, codeOrId),
  })
}

export function useToggleMeToo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (codeOrId) => toggleMeToo(codeOrId),
    onSuccess: (_data, codeOrId) => invalidateIssueViews(queryClient, codeOrId),
  })
}

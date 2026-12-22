import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/services/api/notifications.js'

// How often an open page asks for new alerts.
const REFRESH_MS = 10_000

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications,
    queryFn: getNotifications,
    enabled,
    refetchInterval: REFRESH_MS,
  })
}

/** Announces an alert that arrives while the page is open, and refreshes the lists behind it. */
export function useLiveAlerts(items, announce) {
  const queryClient = useQueryClient()
  const newestSeen = useRef(null)
  useEffect(() => {
    if (!items) return
    const newest = items[0]
    const isNew = newestSeen.current !== null && newest && newest.id !== newestSeen.current
    newestSeen.current = newest?.id ?? 'none'
    if (!isNew || newest.read) return
    announce(`${newest.title}. ${newest.body}`, { tone: 'info' })
    queryClient.invalidateQueries({ queryKey: ['issues', 'list'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }, [items, announce, queryClient])
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
  })
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications }),
  })
}

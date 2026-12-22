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
  const seenUntil = useRef(null)
  useEffect(() => {
    if (!items) return
    const since = seenUntil.current
    seenUntil.current = items[0]?.createdAt ?? ''
    if (since === null) return // the first load is not news
    const fresh = items.filter((item) => !item.read && item.createdAt > since)
    if (fresh.length === 0) return
    for (const item of fresh.reverse()) announce(`${item.title}. ${item.body}`, { tone: 'info' })
    // Lists and the open issue page: its status and buttons may have changed.
    queryClient.invalidateQueries({ queryKey: ['issues'] })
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

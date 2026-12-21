import { http, unwrapData, unwrapEnvelope } from '@/services/http.js'

/** Returns `{ data, meta: { unreadCount } }`. */
export async function getNotifications() {
  return unwrapEnvelope(await http.get('/notifications'))
}

export async function markNotificationRead(id) {
  return unwrapData(await http.post(`/notifications/${encodeURIComponent(id)}/read`))
}

export async function markAllNotificationsRead() {
  return unwrapData(await http.post('/notifications/read-all'))
}

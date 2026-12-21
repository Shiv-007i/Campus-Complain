import { ERROR_CODE } from '@/domain/constants.js'
import { saveDb } from '@/mocks/db.js'
import { fail, ok } from '@/mocks/httpResponse.js'

export function handleGetNotifications(db, viewer) {
  const items = db.notifications
    .filter((n) => n.userId === viewer.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((n) => {
      const issue = db.issues.find((i) => i.id === n.issueId)
      return { ...n, issueCode: issue?.code ?? null }
    })
  const unreadCount = items.filter((n) => !n.read).length
  return ok(items, { unreadCount })
}

export function handleMarkRead(db, viewer, id) {
  const item = db.notifications.find((n) => n.id === id && n.userId === viewer.id)
  if (!item) return fail(404, ERROR_CODE.NOT_FOUND, 'Notification not found.')
  item.read = true
  saveDb(db)
  return ok(item)
}

export function handleMarkAllRead(db, viewer) {
  let count = 0
  for (const item of db.notifications) {
    if (item.userId === viewer.id && !item.read) {
      item.read = true
      count += 1
    }
  }
  saveDb(db)
  return ok({ updated: count })
}

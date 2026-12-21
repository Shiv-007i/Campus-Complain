import { Router } from 'express'
import { prisma } from '../db.js'
import { notFound } from '../http/errors.js'

/** The signed-in user's own notifications (§12.1). Nobody can read or mark anyone else's. */
export const notificationsRouter = Router()

const present = (n) => ({
  id: n.id,
  userId: n.userId,
  type: n.type,
  issueId: n.issueId,
  issueCode: n.issue?.code ?? null,
  title: n.title,
  body: n.body,
  read: n.read,
  createdAt: n.createdAt.toISOString(),
})

notificationsRouter.get('/', async (req, res) => {
  const items = await prisma.notification.findMany({
    where: { userId: req.viewer.id },
    orderBy: { createdAt: 'desc' },
    include: { issue: { select: { code: true } } },
  })
  res.json({
    data: items.map(present),
    meta: { unreadCount: items.filter((n) => !n.read).length },
  })
})

// Registered before '/:id/read' so "read-all" is never taken for an id.
notificationsRouter.post('/read-all', async (req, res) => {
  const { count } = await prisma.notification.updateMany({
    where: { userId: req.viewer.id, read: false },
    data: { read: true },
  })
  res.json({ data: { updated: count } })
})

notificationsRouter.post('/:id/read', async (req, res) => {
  // userId in the filter: another user's id simply is "not found".
  const { count } = await prisma.notification.updateMany({
    where: { id: req.params.id, userId: req.viewer.id },
    data: { read: true },
  })
  if (count === 0) throw notFound('Notification not found.')
  const item = await prisma.notification.findUnique({
    where: { id: req.params.id },
    include: { issue: { select: { code: true } } },
  })
  res.json({ data: present(item) })
})

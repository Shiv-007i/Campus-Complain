import { Router } from 'express'
import { ROLE, TERMINAL_STATUSES } from '@/domain/constants.js'
import { prisma } from '../db.js'
import { requireRole } from '../middleware/auth.js'

/** Fixed lists the forms and filters are built from (§7.3, §7.4), plus staff load. */
export const referenceRouter = Router()

const byPosition = { orderBy: { position: 'asc' } }

referenceRouter.get('/categories', async (_req, res) => {
  const categories = await prisma.category.findMany({
    include: { users: { where: { role: ROLE.COORDINATOR }, select: { identifier: true } } },
    orderBy: { id: 'asc' },
  })
  res.json({
    data: categories.map(({ users, ...cat }) => ({
      ...cat,
      coordinatorId: users[0]?.identifier ?? null, // §3.2: one coordinator per category
    })),
  })
})

referenceRouter.get('/locations', async (_req, res) => {
  const blocks = await prisma.block.findMany({
    ...byPosition,
    include: { floors: { ...byPosition, include: { rooms: byPosition } } },
  })
  // Same tree shape as the Phase 1 mock: Block → floors → rooms.
  res.json({
    data: blocks.map((b) => ({
      id: b.id,
      code: b.code,
      name: b.name,
      floors: b.floors.map((f) => ({
        id: f.id,
        label: f.label,
        rooms: f.rooms.map((r) => ({ id: r.id, code: r.code, name: r.name })),
      })),
    })),
  })
})

referenceRouter.get(
  '/users/staff',
  requireRole(ROLE.COORDINATOR, ROLE.ADMIN),
  async (_req, res) => {
    const [staff, open] = await Promise.all([
      prisma.user.findMany({
        where: { role: ROLE.STAFF, active: true },
        include: { categories: { select: { id: true } } },
        orderBy: { identifier: 'asc' },
      }),
      // Open assignments per staff member, counted by the database in one query.
      prisma.issue.groupBy({
        by: ['assigneeId'],
        where: { assigneeId: { not: null }, status: { notIn: [...TERMINAL_STATUSES] } },
        _count: { _all: true },
      }),
    ])
    const openById = new Map(open.map((row) => [row.assigneeId, row._count._all]))
    res.json({
      data: staff.map((m) => ({
        id: m.id,
        identifier: m.identifier,
        name: m.name,
        trade: m.trade,
        categoryIds: m.categories.map((c) => c.id),
        openAssignments: openById.get(m.id) ?? 0,
      })),
    })
  },
)

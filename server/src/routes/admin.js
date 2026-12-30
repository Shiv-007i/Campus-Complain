import bcrypt from 'bcrypt'
import { Router } from 'express'
import {
  PLACE_SCHEMAS,
  createCategorySchema,
  createUserSchema,
  resetPasswordSchema,
  updateCategorySchema,
  updateUserSchema,
} from '@/domain/adminSchemas.js'
import { ERROR_CODE, ROLE, TERMINAL_STATUSES, WORK_STATUSES } from '@/domain/constants.js'
import { inTransaction, prisma } from '../db.js'
import { conflict, notFound, validationError } from '../http/errors.js'
import { parseOrThrow, readPage, readSearch } from '../http/validate.js'
import { requireRole } from '../middleware/auth.js'

/** Accounts, categories and locations (§3.1). Admin only. */
export const adminRouter = Router()
adminRouter.use(requireRole(ROLE.ADMIN))

const PAGE_SIZE = 20
const open = { status: { notIn: [...TERMINAL_STATUSES] } }

/** Turns the database's "already used" error into a message on the right field. */
const uniqueOr422 = (field, message) => (err) => {
  if (err.code === 'P2025') throw validationError({ categoryIds: 'This category no longer exists' })
  if (err.code !== 'P2002') throw err
  // MongoDB names the index, e.g. "User_email_key"; the field is the middle part.
  const taken = /^[^_]+_(\w+)_key$/.exec(err.meta?.target)?.[1] ?? field
  throw validationError({ [taken]: message })
}

// ── Users ───────────────────────────────────────────────────────────────────
const USER_INCLUDE = {
  categories: { select: { id: true, name: true } },
  _count: {
    select: { reported: true, assigned: { where: { status: { in: [...WORK_STATUSES] } } } },
  },
}

const presentUser = (u) => ({
  id: u.id,
  role: u.role,
  identifier: u.identifier,
  name: u.name,
  email: u.email,
  section: u.section,
  hostelRoom: u.hostelRoom,
  trade: u.trade,
  active: u.active,
  categories: u.categories,
  reportedCount: u._count.reported,
  openAssignments: u._count.assigned,
})

const findUser = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, include: USER_INCLUDE })
  if (!user) throw notFound('User not found.')
  return user
}

const linkCategories = (ids) => ids?.map((id) => ({ id }))

adminRouter.get('/users', async (req, res) => {
  const q = readSearch(req.query.q)
  const contains = { contains: q, mode: 'insensitive' }
  const where = {
    ...(Object.values(ROLE).includes(req.query.role) && { role: req.query.role }),
    ...(q && {
      OR: [
        { name: contains },
        { identifier: contains },
        { email: contains },
        { section: contains },
        { trade: contains },
      ],
    }),
  }
  const total = await prisma.user.count({ where })
  // A page past the end shows the last one, as the issue lists do.
  const page = Math.min(Math.max(1, Math.ceil(total / PAGE_SIZE)), readPage(req.query.page))
  const users = await prisma.user.findMany({
    where,
    include: USER_INCLUDE,
    orderBy: { identifier: 'asc' },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  })
  res.json({ data: users.map(presentUser), meta: { page, pageSize: PAGE_SIZE, total } })
})

adminRouter.post('/users', async (req, res) => {
  const { password, categoryIds, ...data } = parseOrThrow(createUserSchema, req.body)
  const user = await prisma.user
    .create({
      data: {
        ...data,
        passwordHash: await bcrypt.hash(password, 10),
        ...(data.role === ROLE.STAFF && { categories: { connect: linkCategories(categoryIds) } }),
      },
      include: USER_INCLUDE,
    })
    .catch(uniqueOr422('identifier', 'Already used by another account'))
  res.status(201).json({ data: presentUser(user) })
})

adminRouter.patch('/users/:id', async (req, res) => {
  const user = await findUser(req.params.id)
  const { categoryIds, ...data } = parseOrThrow(updateUserSchema, req.body)

  if (data.active === false && user.active) {
    // Nobody may be switched off while work still depends on them.
    if (user.id === req.viewer.id) {
      throw conflict(ERROR_CODE.NOT_ELIGIBLE, 'You cannot switch off your own account.')
    }
    // Resolved jobs count too: the student may still reopen them.
    const unfinished = await prisma.issue.count({ where: { assigneeId: user.id, ...open } })
    if (unfinished > 0) {
      throw conflict(
        ERROR_CODE.NOT_ELIGIBLE,
        `${user.name} still has unfinished jobs (${unfinished}). Reassign them, or wait until the students confirm the fixes.`,
      )
    }
    if (user.role === ROLE.COORDINATOR && user.categories.length > 0) {
      throw conflict(
        ERROR_CODE.NOT_ELIGIBLE,
        `${user.name} still handles ${user.categories.map((c) => c.name).join(', ')}. Give the category to another coordinator first.`,
      )
    }
  }
  const updated = await prisma.user
    .update({
      where: { id: user.id },
      data: {
        ...data,
        ...(categoryIds &&
          user.role === ROLE.STAFF && { categories: { set: linkCategories(categoryIds) } }),
      },
      include: USER_INCLUDE,
    })
    .catch(uniqueOr422('email', 'Already used by another account'))
  res.json({ data: presentUser(updated) })
})

adminRouter.post('/users/:id/password', async (req, res) => {
  const user = await findUser(req.params.id)
  const { password } = parseOrThrow(resetPasswordSchema, req.body)
  await prisma.user.update({
    where: { id: user.id },
    // Raising the version signs the user out everywhere.
    data: { passwordHash: await bcrypt.hash(password, 10), tokenVersion: { increment: 1 } },
  })
  res.json({ data: { changed: true } })
})

// ── Categories ──────────────────────────────────────────────────────────────
adminRouter.get('/categories', async (_req, res) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      users: { select: { id: true, name: true, identifier: true, role: true } },
      _count: { select: { issues: { where: open } } },
    },
  })
  res.json({
    data: categories.map(({ users, _count, ...category }) => ({
      ...category,
      coordinator: users.find((u) => u.role === ROLE.COORDINATOR) ?? null,
      staffCount: users.filter((u) => u.role === ROLE.STAFF).length,
      openIssues: _count.issues,
    })),
  })
})

/** Exactly one coordinator per category (§3.2): the new one replaces the old one. */
async function setCoordinator(tx, categoryId, coordinatorId) {
  const next = await tx.user.findFirst({
    where: { id: coordinatorId, role: ROLE.COORDINATOR, active: true },
  })
  if (!next) throw validationError({ coordinatorId: 'Choose a coordinator' })
  const current = await tx.user.findMany({
    where: { role: ROLE.COORDINATOR, categories: { some: { id: categoryId } } },
    select: { id: true },
  })
  await tx.category.update({
    where: { id: categoryId },
    data: { users: { disconnect: current, connect: { id: next.id } } },
  })
}

adminRouter.post('/categories', async (req, res) => {
  const { id, name, coordinatorId } = parseOrThrow(createCategorySchema, req.body)
  await inTransaction(async (tx) => {
    await tx.category.create({ data: { id, name, icon: 'circle-help' } })
    await setCoordinator(tx, id, coordinatorId)
  }).catch(uniqueOr422('id', 'This code is already used'))
  res.status(201).json({ data: { id } })
})

adminRouter.patch('/categories/:id', async (req, res) => {
  const { id } = req.params
  if (!(await prisma.category.findUnique({ where: { id } }))) throw notFound('Category not found.')
  const { name, coordinatorId } = parseOrThrow(updateCategorySchema, req.body)
  await inTransaction(async (tx) => {
    if (name) await tx.category.update({ where: { id }, data: { name } })
    if (coordinatorId) await setCoordinator(tx, id, coordinatorId)
  })
  res.json({ data: { id } })
})

// ── Locations: /admin/blocks, /admin/floors, /admin/rooms ───────────────────
const PLACES = {
  blocks: { table: prisma.block, name: 'Block', child: 'floors', parent: null },
  floors: { table: prisma.floor, name: 'Floor', child: 'rooms', parent: 'blockId' },
  rooms: { table: prisma.room, name: 'Room', child: 'issues', parent: 'floorId' },
}
const PARENT_TABLE = { blockId: prisma.block, floorId: prisma.floor }

for (const [path, { table, name, child, parent }] of Object.entries(PLACES)) {
  adminRouter.post(`/${path}`, async (req, res) => {
    const data = parseOrThrow(PLACE_SCHEMAS[path], req.body)
    if (parent && !(await PARENT_TABLE[parent].findUnique({ where: { id: data[parent] } }))) {
      throw validationError({ [parent]: 'This place no longer exists' })
    }
    const created = await table
      .create({
        // New places go to the end of their list.
        data: { ...data, id: crypto.randomUUID(), position: await table.count() },
      })
      .catch(uniqueOr422('code', 'This code is already used'))
    res.status(201).json({ data: created })
  })

  adminRouter.patch(`/${path}/:id`, async (req, res) => {
    const schema = PLACE_SCHEMAS[path]
    // A place can be renamed but not moved: past issues point at it.
    const data = parseOrThrow(parent ? schema.omit({ [parent]: true }) : schema, req.body)
    const updated = await table.update({ where: { id: req.params.id }, data }).catch((err) => {
      if (err.code === 'P2025') throw notFound(`${name} not found.`)
      return uniqueOr422('code', 'This code is already used')(err)
    })
    res.json({ data: updated })
  })

  adminRouter.delete(`/${path}/:id`, async (req, res) => {
    const place = await table.findUnique({
      where: { id: req.params.id },
      include: { _count: { select: { [child]: true } } },
    })
    if (!place) throw notFound(`${name} not found.`)
    if (place._count[child] > 0) {
      throw conflict(
        ERROR_CODE.NOT_ELIGIBLE,
        child === 'issues'
          ? 'This room has issues in its history, so it cannot be removed.'
          : `Remove its ${child} first.`,
      )
    }
    await table.delete({ where: { id: place.id } })
    res.json({ data: { id: place.id } })
  })
}

import { Router } from 'express'
import { formatInTimeZone } from 'date-fns-tz'
import {
  ACTION,
  DUPLICATE_LOOKBACK_MS,
  ERROR_CODE,
  EVENT_TYPE as E,
  ISSUE_STATUS as S,
  MAX_OPEN_REPORTS,
  NOTIFICATION_TYPE as N,
  ROLE,
  TERMINAL_STATUSES,
  TIMEZONE,
} from '@/domain/constants.js'
import { formatIssueCode } from '@/domain/format.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import { editIssueSchema, reportIssueSchema } from '@/domain/schemas.js'
import { getVerificationDeadline } from '@/domain/sla.js'
import { prisma } from '../db.js'
import { conflict, forbidden, validationError } from '../http/errors.js'
import { parseOrThrow } from '../http/validate.js'
import { requireRole } from '../middleware/auth.js'
import { autoCloseFirst } from '../issues/autoClose.js'
import { listIssues } from '../issues/listIssues.js'
import { acceptPhotos, deletePhotoFiles, readBody, savePhotos } from '../issues/photos.js'
import { categoryCoordinatorId, findIssueOr404, notify, recordEvent } from '../issues/records.js'
import { ISSUE_INCLUDE, presentIssue, presentIssueDetail, toDomainIssue } from '../issues/view.js'

export const issuesRouter = Router()
issuesRouter.use(autoCloseFirst)

const sendDetail = async (res, idOrCode, viewer, status = 200) => {
  const row = await findIssueOr404(prisma, idOrCode)
  res.status(status).json({ data: presentIssueDetail(row, viewer) })
}

issuesRouter.get('/', async (req, res) => {
  res.json(await listIssues(req.viewer, req.query))
})

/** Open reports in the same category and room from the last 14 days (§7.5). */
issuesRouter.get('/similar', requireRole(ROLE.STUDENT), async (req, res) => {
  const { categoryId, roomId } = req.query
  if (!categoryId || !roomId) return res.json({ data: [] })
  const rows = await prisma.issue.findMany({
    where: {
      categoryId: String(categoryId),
      roomId: String(roomId),
      status: { notIn: [...TERMINAL_STATUSES] },
      reportedAt: { gte: new Date(Date.now() - DUPLICATE_LOOKBACK_MS) },
    },
    include: ISSUE_INCLUDE,
    orderBy: { reportedAt: 'desc' },
  })
  res.json({ data: rows.map((row) => presentIssue(row, req.viewer)) })
})

// Every signed-in user may open any issue; other students see it without the reporter (§3.1).
issuesRouter.get('/:idOrCode', async (req, res) => {
  await sendDetail(res, req.params.idOrCode, req.viewer)
})

issuesRouter.post('/', requireRole(ROLE.STUDENT), acceptPhotos, async (req, res) => {
  const viewer = req.viewer
  const waiting = await prisma.issue.count({
    where: { reporterId: viewer.id, status: S.REPORTED },
  })
  if (waiting >= MAX_OPEN_REPORTS) {
    throw conflict(
      ERROR_CODE.LIMIT_REACHED,
      `You already have ${MAX_OPEN_REPORTS} reports awaiting verification. Wait for one to be reviewed before submitting another.`,
    )
  }
  const data = parseOrThrow(reportIssueSchema, readBody(req))

  // Free-text locations are not allowed (§7.3): the room must sit in the chosen floor and block.
  const room = await prisma.room.findUnique({
    where: { id: data.roomId },
    include: { floor: { select: { blockId: true } } },
  })
  if (!room || room.floorId !== data.floorId || room.floor.blockId !== data.blockId) {
    throw validationError(
      { roomId: 'Selected room does not match the block and floor' },
      'Please choose a valid campus location.',
    )
  }

  const urls = await savePhotos(data.photos)
  const now = new Date()
  const created = await prisma
    .$transaction(async (tx) => {
      // The database hands out the next number, so codes never clash (§7.7).
      const [{ seq }] =
        await tx.$queryRaw`SELECT nextval(pg_get_serial_sequence('"Issue"', 'seq'))::int AS seq`
      const code = formatIssueCode(formatInTimeZone(now, TIMEZONE, 'yyyy'), seq)
      const issue = await tx.issue.create({
        data: {
          seq,
          code,
          title: data.title,
          description: data.description,
          categoryId: data.categoryId,
          roomId: room.id,
          locationDetail: data.locationDetail ?? '',
          urgency: data.urgency,
          reporterId: viewer.id,
          reportedAt: now,
          verificationDeadline: getVerificationDeadline(now.toISOString()),
          photos: { create: urls.map((url) => ({ url, kind: 'REPORT' })) },
        },
      })
      await recordEvent(tx, issue.id, E.CREATED, viewer, { toStatus: S.REPORTED })
      await notify(
        tx,
        await categoryCoordinatorId(tx, issue.categoryId),
        N.STATUS_CHANGED,
        issue.id,
        'New complaint awaiting verification',
        `${code}: ${issue.title}`,
      )
      return issue
    })
    .catch(async (err) => {
      await deletePhotoFiles(urls) // nothing was saved, so drop the files too
      throw err
    })
  await sendDetail(res, created.id, viewer, 201)
})

/** The reporter edits their own complaint while it is still REPORTED (§7.6). */
issuesRouter.patch('/:idOrCode', acceptPhotos, async (req, res) => {
  const viewer = req.viewer
  const row = await findIssueOr404(prisma, req.params.idOrCode, ISSUE_INCLUDE)
  const issue = toDomainIssue(row)
  if (issue.reporterId !== viewer.id) throw forbidden('Only the reporter can edit this complaint.')
  if (!getAvailableActions(issue, viewer).includes(ACTION.EDIT)) {
    throw conflict(
      ERROR_CODE.INVALID_TRANSITION,
      'A complaint can only be edited while it is still Reported.',
    )
  }
  const patch = parseOrThrow(editIssueSchema, readBody(req))

  const newUrls = patch.photos ? await savePhotos(patch.photos) : null
  const oldReportPhotos = row.photos.filter((p) => p.kind === 'REPORT')
  await prisma.$transaction(async (tx) => {
    await tx.issue.update({
      where: { id: row.id },
      data: {
        title: patch.title,
        description: patch.description,
        locationDetail: patch.locationDetail,
        urgency: patch.urgency,
      },
    })
    if (newUrls) {
      await tx.issuePhoto.deleteMany({ where: { id: { in: oldReportPhotos.map((p) => p.id) } } })
      await tx.issuePhoto.createMany({
        data: newUrls.map((url) => ({ issueId: row.id, url, kind: 'REPORT' })),
      })
    }
    await recordEvent(tx, row.id, E.EDITED, viewer, { note: 'Updated complaint details.' })
  })
  if (newUrls) await deletePhotoFiles(oldReportPhotos.map((p) => p.url))
  await sendDetail(res, row.id, viewer)
})

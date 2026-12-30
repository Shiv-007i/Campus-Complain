import bcrypt from 'bcrypt'
import { CATEGORIES } from '@/domain/constants.js'
import { createSeedData } from '@/mocks/data/seed.js'
import { setIssueSeq } from '../issues/records.js'

const BCRYPT_ROUNDS = 10
const SEQ_FROM_CODE = (code) => Number(code.split('-').pop())

/**
 * Fills the database with the same demo data as Phase 1 (README §8, P2-02):
 * the seeded generators in client/src/mocks/data run unchanged, so the 85
 * students, the curated demo student and the ~60 issues are identical.
 * Timestamps are relative to `now`, so deadlines look realistic after a reseed.
 */
export async function seedDatabase(prisma, now = new Date()) {
  const data = createSeedData(now)

  // Hash each demo password once (all students share one), not once per user.
  const plain = [...new Set(data.users.map((u) => u.password))]
  const hashes = new Map(
    await Promise.all(plain.map(async (p) => [p, await bcrypt.hash(p, BCRYPT_ROUNDS)])),
  )

  await prisma.$transaction(
    async (tx) => {
      // Children first, so foreign keys never block the wipe.
      await tx.notification.deleteMany()
      await tx.affectedUser.deleteMany()
      await tx.escalation.deleteMany()
      await tx.comment.deleteMany()
      await tx.issueEvent.deleteMany()
      await tx.issuePhoto.deleteMany()
      await tx.issue.updateMany({ data: { duplicateOfId: null } })
      await tx.issue.deleteMany()
      await tx.user.deleteMany()
      await tx.room.deleteMany()
      await tx.floor.deleteMany()
      await tx.block.deleteMany()
      await tx.category.deleteMany()

      await tx.category.createMany({
        data: CATEGORIES.map(({ id, name, icon }) => ({ id, name, icon })),
      })
      for (const [position, block] of data.locations.entries()) {
        await tx.block.create({
          data: {
            id: block.id,
            position,
            code: block.code,
            name: block.name,
            floors: {
              create: block.floors.map((floor, floorPos) => ({
                id: floor.id,
                position: floorPos,
                label: floor.label,
                rooms: {
                  create: floor.rooms.map(({ id, code, name }, roomPos) => ({
                    id,
                    code,
                    name,
                    position: roomPos,
                  })),
                },
              })),
            },
          },
        })
      }

      // One create per user, because the category links (many-to-many) need connect.
      for (const u of data.users) {
        await tx.user.create({
          data: {
            id: u.id,
            role: u.role,
            identifier: u.identifier,
            name: u.name,
            email: u.email,
            passwordHash: hashes.get(u.password),
            section: u.section,
            hostelRoom: u.hostelRoom,
            trade: u.trade,
            categories: { connect: (u.categoryIds ?? []).map((id) => ({ id })) },
          },
        })
      }

      // Insert issues without duplicate links first: an issue may point at one inserted later.
      await tx.issue.createMany({
        data: data.issues.map((i) => ({
          id: i.id,
          seq: SEQ_FROM_CODE(i.code),
          code: i.code,
          title: i.title,
          description: i.description,
          categoryId: i.categoryId,
          roomId: i.location.roomId,
          locationDetail: i.location.detail ?? '',
          urgency: i.urgency,
          priority: i.priority,
          status: i.status,
          reporterId: i.reporterId,
          assigneeId: i.assigneeId,
          reportedAt: i.reportedAt,
          verifiedAt: i.verifiedAt,
          assignedAt: i.assignedAt,
          startedAt: i.startedAt,
          resolvedAt: i.resolvedAt,
          closedAt: i.closedAt,
          verificationDeadline: i.verificationDeadline,
          resolutionDeadline: i.resolutionDeadline,
          escalationLevel: i.escalationLevel,
          lastEscalatedAt: i.lastEscalatedAt,
          reopenCount: i.reopenCount,
          rejectReason: i.rejectReason,
          rating: i.rating ?? null,
          feedback: i.feedback ?? null,
          createdAt: i.createdAt,
          updatedAt: i.updatedAt,
        })),
      })
      for (const i of data.issues.filter((x) => x.duplicateOfId)) {
        await tx.issue.update({ where: { id: i.id }, data: { duplicateOfId: i.duplicateOfId } })
      }

      await tx.issuePhoto.createMany({
        data: data.issues.flatMap((i) =>
          i.photos.map((p) => ({ id: p.id, issueId: i.id, url: p.url, kind: p.kind })),
        ),
      })
      await tx.issueEvent.createMany({
        data: data.events.map((e) => ({
          id: e.id,
          issueId: e.issueId,
          type: e.type,
          fromStatus: e.fromStatus,
          toStatus: e.toStatus,
          actorId: e.actor?.id ?? null, // SYSTEM events have no actor row
          note: e.note,
          createdAt: e.createdAt,
        })),
      })
      await tx.comment.createMany({
        data: data.comments.map((c) => ({
          id: c.id,
          issueId: c.issueId,
          authorId: c.author.id,
          body: c.body,
          createdAt: c.createdAt,
        })),
      })
      await tx.escalation.createMany({ data: data.escalations })
      await tx.affectedUser.createMany({ data: data.affected })
      await tx.notification.createMany({ data: data.notifications })

      // New reports continue numbering after the seeded ones.
      await setIssueSeq(tx, Math.max(...data.issues.map((i) => SEQ_FROM_CODE(i.code))))
    },
    { timeout: 60_000 },
  )

  return { users: data.users.length, issues: data.issues.length, events: data.events.length }
}

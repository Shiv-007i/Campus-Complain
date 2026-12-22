import {
  CONFIRM_WINDOW_MS,
  DAY_MS,
  ESCALATION_KIND as K,
  EVENT_TYPE as E,
  HOUR_MS,
  ISSUE_STATUS as S,
  NOTIFICATION_TYPE as N,
  PRIORITY as P,
  REJECT_REASON,
  RESOLUTION_WINDOW_MS,
  ROLE,
  SYSTEM_ROLE,
  PRIORITY_LABEL,
} from '@/domain/constants.js'
import { formatIssueCode } from '@/domain/format.js'
import { getResolutionDeadline, getVerificationDeadline } from '@/domain/sla.js'
import { ISSUE_TEMPLATES } from '@/mocks/data/issueTemplates.js'
import { buildLocationIndex } from '@/mocks/data/locations.js'

const STAFF_BY_CATEGORY = {
  ELEC: ['stf_001', 'stf_002'],
  PLMB: ['stf_003', 'stf_004'],
  FURN: ['stf_005', 'stf_006'],
  HKSP: ['stf_007', 'stf_008'],
  ITNW: ['stf_009', 'stf_010'],
  CLEQ: ['stf_009', 'stf_010'],
  OTHR: ['stf_009', 'stf_010'],
}

const COORD_BY_CATEGORY = {
  ELEC: 'crd_001',
  PLMB: 'crd_002',
  FURN: 'crd_003',
  HKSP: 'crd_004',
  ITNW: 'crd_005',
  CLEQ: 'crd_005',
  OTHR: 'crd_005',
}

const actorSummary = (user) => ({
  id: user.id,
  name: user.name,
  role: user.role,
})

function addEvent(
  events,
  issueId,
  type,
  actor,
  createdAt,
  { fromStatus = null, toStatus = null, note = null } = {},
) {
  events.push({
    id: `ev_${events.length + 1}`,
    issueId,
    type,
    fromStatus,
    toStatus,
    actor: actor === SYSTEM_ROLE ? { role: SYSTEM_ROLE } : actorSummary(actor),
    note,
    createdAt,
  })
}

function addNotification(
  notifications,
  userId,
  type,
  issueId,
  title,
  body,
  createdAt,
  read = false,
) {
  notifications.push({
    id: `ntf_${notifications.length + 1}`,
    userId,
    type,
    issueId,
    title,
    body,
    read,
    createdAt,
  })
}

function buildIssueRecord({
  seq,
  year,
  now,
  locationIndex,
  categoryId,
  roomId,
  locationDetail = '',
  title,
  description,
  urgency,
  priority = null,
  status,
  reporterId,
  assigneeId = null,
  reportedAt,
  verifiedAt = null,
  assignedAt = null,
  startedAt = null,
  resolvedAt = null,
  closedAt = null,
  escalationLevel = 0,
  lastEscalatedAt = null,
  reopenCount = 0,
  duplicateOfId = null,
  rejectReason = null,
  hasResolutionPhoto = false,
}) {
  const loc = locationIndex.get(roomId)
  const verificationDeadline = getVerificationDeadline(reportedAt).toISOString()
  const resolutionDeadline =
    verifiedAt && priority ? getResolutionDeadline(verifiedAt, priority).toISOString() : null
  const timestamps = [
    reportedAt,
    verifiedAt,
    assignedAt,
    startedAt,
    resolvedAt,
    closedAt,
    lastEscalatedAt,
  ].filter(Boolean)
  const updatedAt = timestamps.sort().at(-1) ?? new Date(now).toISOString()
  const id = `iss_${String(seq).padStart(4, '0')}`
  const photos = [{ id: `ph_${seq}_1`, url: `demo:${categoryId}`, kind: 'REPORT' }]
  if (hasResolutionPhoto) {
    photos.push({ id: `ph_${seq}_2`, url: `demo:${categoryId}`, kind: 'RESOLUTION' })
  }

  return {
    id,
    code: formatIssueCode(year, seq),
    title,
    description,
    categoryId,
    location: {
      blockId: loc.blockId,
      floorId: loc.floorId,
      roomId: loc.roomId,
      detail: locationDetail,
      label: loc.label,
    },
    urgency,
    priority,
    status,
    reporterId,
    assigneeId,
    photos,
    affectedCount: 0,
    reportedAt,
    verifiedAt,
    assignedAt,
    startedAt,
    resolvedAt,
    closedAt,
    verificationDeadline,
    resolutionDeadline,
    escalationLevel,
    lastEscalatedAt,
    reopenCount,
    duplicateOfId,
    rejectReason,
    createdAt: reportedAt,
    updatedAt,
  }
}

/**
 * Generates all ~60 issues (7 exact curated issues for Aarav Mehta per §8.3,
 * plus 53 seeded issues meeting every §8.2 minimum), along with events,
 * comments, escalations, notifications and affected ("Me too") rows.
 */
export function buildIssuesData({ users, locations, now = new Date(), rng }) {
  const year = now.getUTCFullYear()
  const ago = (ms) => new Date(now.getTime() - ms).toISOString()
  const userById = new Map(users.map((u) => [u.id, u]))
  const students = users.filter((u) => u.role === ROLE.STUDENT)
  const otherStudents = students.filter((u) => u.id !== 'stu_001')
  const aarav = userById.get('stu_001')
  const admin = userById.get('adm_001')
  const locationIndex = buildLocationIndex(locations)

  const issues = []
  const events = []
  const comments = []
  const escalations = []
  const notifications = []
  const affected = [] // { issueId, userId, createdAt }

  const addAffected = (issueId, userIds) => {
    for (const userId of userIds) {
      if (!affected.some((a) => a.issueId === issueId && a.userId === userId)) {
        affected.push({ issueId, userId, createdAt: ago(rng.int(2, 60) * HOUR_MS) })
      }
    }
  }

  let seq = 101
  const nextSeq = () => seq++

  // First create an open reference issue owned by another student so Aarav's issue #7
  // can link to it as a DUPLICATE (§8.3).
  const refDupTemplate = ISSUE_TEMPLATES[0] // A-101 flickering tube lights
  const dupTarget = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: refDupTemplate.categoryId,
    roomId: refDupTemplate.roomId,
    locationDetail: 'Above the front whiteboard',
    title: refDupTemplate.title,
    description: refDupTemplate.description,
    urgency: P.MEDIUM,
    priority: P.MEDIUM,
    status: S.ASSIGNED,
    reporterId: otherStudents[0].id,
    assigneeId: 'stf_001',
    reportedAt: ago(20 * HOUR_MS),
    verifiedAt: ago(16 * HOUR_MS),
    assignedAt: ago(14 * HOUR_MS),
  })
  issues.push(dupTarget)
  addEvent(events, dupTarget.id, E.CREATED, otherStudents[0], dupTarget.reportedAt, {
    toStatus: S.REPORTED,
  })
  addEvent(events, dupTarget.id, E.STATUS_CHANGED, userById.get('crd_001'), dupTarget.verifiedAt, {
    fromStatus: S.REPORTED,
    toStatus: S.VERIFIED,
    note: 'Verified during morning round. Priority set to Medium.',
  })
  addEvent(events, dupTarget.id, E.ASSIGNED, userById.get('crd_001'), dupTarget.assignedAt, {
    fromStatus: S.VERIFIED,
    toStatus: S.ASSIGNED,
    note: 'Assigned to Ravi Kumar (Electrician).',
  })

  // ── Aarav Mehta's exact 7 curated issues (README §8.3) ────────────────────
  // 1. REPORTED, 2 h old, on track (edit + withdraw).
  const a1 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'FURN',
    roomId: 'rm_h1_214',
    locationDetail: 'Study desk near the balcony door',
    title: 'Desk drawer wheel broken inside room H1-214',
    description:
      'The bottom drawer of the hostel study table dropped off its metal slider track and will not slide back in smoothly.',
    urgency: P.LOW,
    status: S.REPORTED,
    reporterId: aarav.id,
    reportedAt: ago(2 * HOUR_MS),
  })
  issues.push(a1)
  addEvent(events, a1.id, E.CREATED, aarav, a1.reportedAt, { toStatus: S.REPORTED })

  // 2. REPORTED, 30 h old, verification overdue → escalation eligible!
  const a2 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'PLMB',
    roomId: 'rm_h1_2_wr',
    locationDetail: 'Far corner sink',
    title: 'No cold water from right sink in H1-2-WR',
    description:
      'Only rusty lukewarm drops come from the right washbasin tap on the second floor since yesterday morning.',
    urgency: P.MEDIUM,
    status: S.REPORTED,
    reporterId: aarav.id,
    reportedAt: ago(30 * HOUR_MS),
  })
  issues.push(a2)
  addEvent(events, a2.id, E.CREATED, aarav, a2.reportedAt, { toStatus: S.REPORTED })
  addNotification(
    notifications,
    aarav.id,
    N.DEADLINE,
    a2.id,
    'Verification window overdue',
    `${a2.code} has been awaiting verification for over 24 h. You can now escalate it.`,
    ago(5 * HOUR_MS),
    false,
  )

  // 3. ASSIGNED, HIGH (24 h window), due in 4 h → verified 20 h ago → DUE_SOON, not eligible yet.
  const a3 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'CLEQ',
    roomId: 'rm_b_g_sem',
    locationDetail: 'Main ceiling mount',
    title: 'HDMI input keeps dropping out in Seminar Hall',
    description:
      'During presentations the projector blanks out every few minutes and searches for input signal even with a fresh cable.',
    urgency: P.HIGH,
    priority: P.HIGH,
    status: S.ASSIGNED,
    reporterId: aarav.id,
    assigneeId: 'stf_009',
    reportedAt: ago(23 * HOUR_MS),
    verifiedAt: ago(20 * HOUR_MS),
    assignedAt: ago(18 * HOUR_MS),
  })
  issues.push(a3)
  addEvent(events, a3.id, E.CREATED, aarav, a3.reportedAt, { toStatus: S.REPORTED })
  addEvent(events, a3.id, E.STATUS_CHANGED, userById.get('crd_005'), a3.verifiedAt, {
    fromStatus: S.REPORTED,
    toStatus: S.VERIFIED,
    note: 'Confirmed before tomorrow seminar schedule. Priority set to High.',
  })
  addEvent(events, a3.id, E.ASSIGNED, userById.get('crd_005'), a3.assignedAt, {
    fromStatus: S.VERIFIED,
    toStatus: S.ASSIGNED,
    note: 'Assigned to Arvind Rao (IT Technician).',
  })

  // 4. IN_PROGRESS, MEDIUM (3 d window), overdue by 1 d (verified 4 d ago), escalated L1 18 h ago → cooldown!
  const a4 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'ELEC',
    roomId: 'rm_c_204',
    locationDetail: 'Third fan from the door',
    title: 'Ceiling fan in C-204 grinding and wobbling',
    description:
      'The third ceiling fan from the door in C-204 makes a loud grinding noise and wobbles badly. ' +
      'We moved away from the first two benches during the lab because it looked like it could come loose.',
    urgency: P.HIGH,
    priority: P.MEDIUM,
    status: S.IN_PROGRESS,
    reporterId: aarav.id,
    assigneeId: 'stf_001',
    reportedAt: ago(4 * DAY_MS + 4 * HOUR_MS),
    verifiedAt: ago(4 * DAY_MS),
    assignedAt: ago(4 * DAY_MS - HOUR_MS),
    startedAt: ago(3 * DAY_MS - 2 * HOUR_MS),
    escalationLevel: 1,
    lastEscalatedAt: ago(18 * HOUR_MS),
  })
  issues.push(a4)
  addEvent(events, a4.id, E.CREATED, aarav, a4.reportedAt, { toStatus: S.REPORTED })
  addEvent(events, a4.id, E.STATUS_CHANGED, userById.get('crd_001'), a4.verifiedAt, {
    fromStatus: S.REPORTED,
    toStatus: S.VERIFIED,
    note: 'Checked in the lab. Final priority set to Medium.',
  })
  addEvent(events, a4.id, E.ASSIGNED, userById.get('crd_001'), a4.assignedAt, {
    fromStatus: S.VERIFIED,
    toStatus: S.ASSIGNED,
    note: 'Assigned to Ravi Kumar (Electrician).',
  })
  addEvent(events, a4.id, E.STATUS_CHANGED, userById.get('stf_001'), a4.startedAt, {
    fromStatus: S.ASSIGNED,
    toStatus: S.IN_PROGRESS,
    note: 'Fan taken down for inspection. The bearing needs replacing.',
  })
  addEvent(events, a4.id, E.ESCALATED, aarav, a4.lastEscalatedAt, {
    note: 'The fan is still missing and the lab gets very hot during afternoon practicals.',
  })
  escalations.push({
    id: 'esc_1',
    issueId: a4.id,
    kind: K.REMINDER,
    level: 1,
    reason: 'The fan is still missing and the lab gets very hot during afternoon practicals.',
    createdAt: a4.lastEscalatedAt,
    ackById: null,
    ackNote: null,
    ackAt: null,
  })
  comments.push({
    id: `cm_${comments.length + 1}`,
    issueId: a4.id,
    author: actorSummary(userById.get('crd_001')),
    body: 'A replacement bearing has been ordered from the central store. It should arrive by Thursday.',
    createdAt: ago(26 * HOUR_MS),
  })
  addAffected(a4.id, [otherStudents[1].id, otherStudents[2].id, otherStudents[3].id])

  // 5. RESOLVED, 10 h ago → confirm fix / reopen actions!
  const a5 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'ITNW',
    roomId: 'rm_c_204',
    locationDetail: 'Row 2 seat 6',
    title: 'Data Science Lab LAN port not detecting cable',
    description:
      'The wall Ethernet socket behind workstation DS-06 shows no link light even after trying two different patch cables.',
    urgency: P.MEDIUM,
    priority: P.MEDIUM,
    status: S.RESOLVED,
    reporterId: aarav.id,
    assigneeId: 'stf_010',
    reportedAt: ago(40 * HOUR_MS),
    verifiedAt: ago(36 * HOUR_MS),
    assignedAt: ago(34 * HOUR_MS),
    startedAt: ago(20 * HOUR_MS),
    resolvedAt: ago(10 * HOUR_MS),
    hasResolutionPhoto: true,
  })
  issues.push(a5)
  addEvent(events, a5.id, E.CREATED, aarav, a5.reportedAt, { toStatus: S.REPORTED })
  addEvent(events, a5.id, E.STATUS_CHANGED, userById.get('crd_005'), a5.verifiedAt, {
    fromStatus: S.REPORTED,
    toStatus: S.VERIFIED,
    note: 'Priority set to Medium.',
  })
  addEvent(events, a5.id, E.ASSIGNED, userById.get('crd_005'), a5.assignedAt, {
    fromStatus: S.VERIFIED,
    toStatus: S.ASSIGNED,
    note: 'Assigned to Deepak Tiwari (IT Technician).',
  })
  addEvent(events, a5.id, E.STATUS_CHANGED, userById.get('stf_010'), a5.startedAt, {
    fromStatus: S.ASSIGNED,
    toStatus: S.IN_PROGRESS,
    note: 'Testing keystone jack continuity.',
  })
  addEvent(events, a5.id, E.STATUS_CHANGED, userById.get('stf_010'), a5.resolvedAt, {
    fromStatus: S.IN_PROGRESS,
    toStatus: S.RESOLVED,
    note: 'Replaced the faulty RJ45 keystone module and verified 1 Gbps link.',
  })
  addNotification(
    notifications,
    aarav.id,
    N.RESOLVED,
    a5.id,
    'Please confirm the fix',
    `${a5.code} was marked resolved 10 h ago. Confirm it is fixed or reopen it within 72 h.`,
    a5.resolvedAt,
    false,
  )

  // 6. CLOSED, resolved on time, full timeline and 2 comments.
  const a6 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'HKSP',
    roomId: 'rm_h1_g_mess',
    locationDetail: 'Near water jug rack',
    title: 'Sticky floor spill beside mess tray return',
    description:
      'Curry spilled near the tray collection rack during dinner and was still slick the next morning.',
    urgency: P.MEDIUM,
    priority: P.LOW,
    status: S.CLOSED,
    reporterId: aarav.id,
    assigneeId: 'stf_007',
    reportedAt: ago(10 * DAY_MS),
    verifiedAt: ago(9 * DAY_MS + 18 * HOUR_MS),
    assignedAt: ago(9 * DAY_MS + 16 * HOUR_MS),
    startedAt: ago(9 * DAY_MS + 12 * HOUR_MS),
    resolvedAt: ago(9 * DAY_MS + 10 * HOUR_MS),
    closedAt: ago(9 * DAY_MS),
    hasResolutionPhoto: true,
  })
  issues.push(a6)
  addEvent(events, a6.id, E.CREATED, aarav, a6.reportedAt, { toStatus: S.REPORTED })
  addEvent(events, a6.id, E.STATUS_CHANGED, userById.get('crd_004'), a6.verifiedAt, {
    fromStatus: S.REPORTED,
    toStatus: S.VERIFIED,
    note: 'Verified with mess supervisor. Priority set to Low.',
  })
  addEvent(events, a6.id, E.ASSIGNED, userById.get('crd_004'), a6.assignedAt, {
    fromStatus: S.VERIFIED,
    toStatus: S.ASSIGNED,
    note: 'Assigned to Sunita Devi (Housekeeping Supervisor).',
  })
  addEvent(events, a6.id, E.STATUS_CHANGED, userById.get('stf_007'), a6.startedAt, {
    fromStatus: S.ASSIGNED,
    toStatus: S.IN_PROGRESS,
    note: 'Deep-scrubbing area with degreaser.',
  })
  addEvent(events, a6.id, E.STATUS_CHANGED, userById.get('stf_007'), a6.resolvedAt, {
    fromStatus: S.IN_PROGRESS,
    toStatus: S.RESOLVED,
    note: 'Area cleaned and dried completely before breakfast service.',
  })
  addEvent(events, a6.id, E.STATUS_CHANGED, aarav, a6.closedAt, {
    fromStatus: S.RESOLVED,
    toStatus: S.CLOSED,
    note: 'Confirmed clean this morning.',
  })
  comments.push({
    id: `cm_${comments.length + 1}`,
    issueId: a6.id,
    author: actorSummary(userById.get('crd_004')),
    body: 'Thanks for flagging this early so morning staff could clean before rush hour.',
    createdAt: ago(9 * DAY_MS + 14 * HOUR_MS),
  })
  comments.push({
    id: `cm_${comments.length + 1}`,
    issueId: a6.id,
    author: actorSummary(aarav),
    body: 'Checked after breakfast, floor is dry and spotless now.',
    createdAt: ago(9 * DAY_MS + 2 * HOUR_MS),
  })
  addNotification(
    notifications,
    aarav.id,
    N.COMMENT,
    a6.id,
    'New comment on your complaint',
    `Vikram Deshmukh commented on ${a6.code}.`,
    ago(9 * DAY_MS + 14 * HOUR_MS),
    true,
  )

  // 7. REJECTED as duplicate, linked to another student's open issue (dupTarget).
  const a7 = buildIssueRecord({
    seq: nextSeq(),
    year,
    now,
    locationIndex,
    categoryId: 'ELEC',
    roomId: 'rm_a_101',
    locationDetail: 'Front bench area',
    title: 'Whiteboard tube lights blinking in A-101 lecture room',
    description:
      'Both front fluorescent lights near the podium keep flickering on and off through the entire morning session.',
    urgency: P.MEDIUM,
    status: S.REJECTED,
    reporterId: aarav.id,
    reportedAt: ago(18 * HOUR_MS),
    duplicateOfId: dupTarget.id,
    rejectReason: REJECT_REASON.DUPLICATE,
  })
  issues.push(a7)
  addEvent(events, a7.id, E.CREATED, aarav, a7.reportedAt, { toStatus: S.REPORTED })
  addEvent(events, a7.id, E.STATUS_CHANGED, userById.get('crd_001'), ago(15 * HOUR_MS), {
    fromStatus: S.REPORTED,
    toStatus: S.REJECTED,
    note: `Duplicate of ${dupTarget.code}. Please add "Me too" on the original report to follow updates.`,
  })

  // Aarav pressed "Me too" on ONE other issue (dupTarget, §8.3).
  addAffected(dupTarget.id, [aarav.id, otherStudents[4].id, otherStudents[5].id])

  // ── Remaining 52 templates → 60 total issues ──────────────────────────────
  // Plan statuses so every §8.2 minimum is comfortably exceeded.
  const statusPlan = [
    // 5 more REPORTED (4 verification-overdue, 1 fresh)
    S.REPORTED,
    S.REPORTED,
    S.REPORTED,
    S.REPORTED,
    S.REPORTED,
    // 6 VERIFIED (some overdue, some due soon)
    S.VERIFIED,
    S.VERIFIED,
    S.VERIFIED,
    S.VERIFIED,
    S.VERIFIED,
    S.VERIFIED,
    // 10 ASSIGNED
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    S.ASSIGNED,
    // 10 IN_PROGRESS
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    S.IN_PROGRESS,
    // 6 RESOLVED (waiting confirmation)
    S.RESOLVED,
    S.RESOLVED,
    S.RESOLVED,
    S.RESOLVED,
    S.RESOLVED,
    S.RESOLVED,
    // 8 CLOSED
    S.CLOSED,
    S.CLOSED,
    S.CLOSED,
    S.CLOSED,
    S.CLOSED,
    S.CLOSED,
    S.CLOSED,
    S.CLOSED,
    // 4 REJECTED (at least 2 duplicates total)
    S.REJECTED,
    S.REJECTED,
    S.REJECTED,
    S.REJECTED,
    // 3 WITHDRAWN
    S.WITHDRAWN,
    S.WITHDRAWN,
    S.WITHDRAWN,
  ]

  // Skip template 0 because dupTarget already used it.
  const remainingTemplates = ISSUE_TEMPLATES.slice(1)
  let overdueCreated = 1 // a4 is already overdue
  let dueSoonCreated = 1 // a3 is already due soon
  let escalatedL1Created = 1 // a4 is already L1
  let escalatedL2Created = 0
  let reopenedCreated = 0
  let requestCreated = false
  let dupRejectedCreated = 1 // a7 is already duplicate rejected

  remainingTemplates.forEach((tpl, idx) => {
    const status = statusPlan[idx % statusPlan.length]
    const reporter = otherStudents[(idx + 3) % otherStudents.length]
    const coord = userById.get(COORD_BY_CATEGORY[tpl.categoryId])
    const staffPool = STAFF_BY_CATEGORY[tpl.categoryId]
    const staff = userById.get(staffPool[idx % staffPool.length])
    const urgency = [P.LOW, P.MEDIUM, P.HIGH, P.CRITICAL][idx % 4]
    const priority =
      status === S.REPORTED || status === S.WITHDRAWN || status === S.REJECTED
        ? null
        : [P.LOW, P.MEDIUM, P.HIGH, P.CRITICAL][(idx + 1) % 4]

    let reportedAt
    let verifiedAt = null
    let assignedAt = null
    let startedAt = null
    let resolvedAt = null
    let closedAt = null
    let escalationLevel = 0
    let lastEscalatedAt = null
    let reopenCount = 0
    let duplicateOfId = null
    let rejectReason = null
    let assigneeId = null

    if (status === S.REPORTED) {
      // First 4 are verification-overdue (> 24 h), last is fresh.
      const hoursOld = idx < 4 ? 28 + idx * 7 : 6
      reportedAt = ago(hoursOld * HOUR_MS)
    } else if (status === S.WITHDRAWN) {
      reportedAt = ago((48 + idx * 3) * HOUR_MS)
    } else if (status === S.REJECTED) {
      reportedAt = ago((36 + idx * 2) * HOUR_MS)
      if (dupRejectedCreated < 3) {
        rejectReason = REJECT_REASON.DUPLICATE
        duplicateOfId = issues[idx % 5].id
        dupRejectedCreated += 1
      } else if (idx % 2 === 0) {
        rejectReason = REJECT_REASON.INVALID
      } else {
        rejectReason = REJECT_REASON.OUT_OF_SCOPE
      }
    } else {
      const windowMs = RESOLUTION_WINDOW_MS[priority]
      if (
        (status === S.VERIFIED || status === S.ASSIGNED || status === S.IN_PROGRESS) &&
        overdueCreated < 10
      ) {
        // Force OVERDUE: verified older than SLA window.
        verifiedAt = ago(windowMs + (6 + (idx % 4) * 10) * HOUR_MS)
        overdueCreated += 1
        if (escalatedL2Created < 2) {
          // Both chances used: the first student has written to the admin, the second may do so.
          escalationLevel = 2
          lastEscalatedAt = ago((escalatedL2Created === 0 ? 4 : 50) * HOUR_MS)
          verifiedAt = ago(windowMs + 6 * DAY_MS)
          escalatedL2Created += 1
        } else if (escalatedL1Created < 4) {
          escalationLevel = 1
          lastEscalatedAt = ago(10 * HOUR_MS)
          escalatedL1Created += 1
        }
      } else if (
        (status === S.VERIFIED || status === S.ASSIGNED || status === S.IN_PROGRESS) &&
        dueSoonCreated < 6
      ) {
        // Force DUE_SOON: ~15% of window remaining.
        verifiedAt = ago(Math.round(windowMs * 0.85))
        dueSoonCreated += 1
      } else if (status === S.RESOLVED) {
        // Resolved within last 60 h so auto-close does not immediately flip them.
        verifiedAt = ago(Math.max(windowMs * 0.6, 20 * HOUR_MS))
        resolvedAt = ago((4 + (idx % 5) * 9) * HOUR_MS)
      } else if (status === S.CLOSED) {
        // Older closed issues: mix of MET and MISSED.
        const missed = idx % 3 === 0
        verifiedAt = ago((12 + (idx % 5)) * DAY_MS)
        resolvedAt = new Date(
          new Date(verifiedAt).getTime() +
            (missed ? windowMs + 14 * HOUR_MS : Math.round(windowMs * 0.6)),
        ).toISOString()
        closedAt = new Date(
          new Date(resolvedAt).getTime() + (missed ? CONFIRM_WINDOW_MS : 12 * HOUR_MS),
        ).toISOString()
      } else {
        // ON_TRACK
        verifiedAt = ago(Math.round(windowMs * 0.25))
      }

      reportedAt = new Date(new Date(verifiedAt).getTime() - 4 * HOUR_MS).toISOString()
      if (status !== S.VERIFIED) {
        assigneeId = staff.id
        assignedAt = new Date(new Date(verifiedAt).getTime() + HOUR_MS).toISOString()
      }
      if (status === S.IN_PROGRESS || status === S.RESOLVED || status === S.CLOSED) {
        startedAt = new Date(new Date(assignedAt).getTime() + 2 * HOUR_MS).toISOString()
      }
      if (status === S.ASSIGNED && reopenedCreated < 3) {
        reopenCount = 1
        escalationLevel += 1 // "not fixed" uses up a chance (D-028)
        lastEscalatedAt ??= ago(8 * HOUR_MS)
        reopenedCreated += 1
      }
    }

    const issue = buildIssueRecord({
      seq: nextSeq(),
      year,
      now,
      locationIndex,
      categoryId: tpl.categoryId,
      roomId: tpl.roomId,
      title: tpl.title,
      description: tpl.description,
      urgency,
      priority,
      status,
      reporterId: reporter.id,
      assigneeId,
      reportedAt,
      verifiedAt,
      assignedAt,
      startedAt,
      resolvedAt,
      closedAt,
      escalationLevel,
      lastEscalatedAt,
      reopenCount,
      duplicateOfId,
      rejectReason,
      hasResolutionPhoto: status === S.RESOLVED || status === S.CLOSED,
    })
    issues.push(issue)

    addEvent(events, issue.id, E.CREATED, reporter, reportedAt, { toStatus: S.REPORTED })
    if (status === S.WITHDRAWN) {
      addEvent(events, issue.id, E.STATUS_CHANGED, reporter, ago(20 * HOUR_MS), {
        fromStatus: S.REPORTED,
        toStatus: S.WITHDRAWN,
        note: 'Issue resolved itself before inspection.',
      })
    } else if (status === S.REJECTED) {
      addEvent(events, issue.id, E.STATUS_CHANGED, coord, ago(24 * HOUR_MS), {
        fromStatus: S.REPORTED,
        toStatus: S.REJECTED,
        note:
          rejectReason === REJECT_REASON.DUPLICATE
            ? 'Duplicate of an already active report for the same location.'
            : 'Insufficient evidence or falls outside maintenance scope.',
      })
    } else if (verifiedAt) {
      addEvent(events, issue.id, E.STATUS_CHANGED, coord, verifiedAt, {
        fromStatus: S.REPORTED,
        toStatus: S.VERIFIED,
        note: `Verified by coordinator. Priority set to ${PRIORITY_LABEL[priority]}.`,
      })
      if (assignedAt) {
        addEvent(events, issue.id, E.ASSIGNED, coord, assignedAt, {
          fromStatus: S.VERIFIED,
          toStatus: S.ASSIGNED,
          note: `Assigned to ${staff.name} (${staff.trade}).`,
        })
      }
      if (reopenCount > 0) {
        addEvent(events, issue.id, E.REOPENED, reporter, ago(8 * HOUR_MS), {
          fromStatus: S.RESOLVED,
          toStatus: S.ASSIGNED,
          note: 'Problem returned after a few hours of regular use; please inspect again.',
        })
      }
      if (startedAt) {
        addEvent(events, issue.id, E.STATUS_CHANGED, staff, startedAt, {
          fromStatus: S.ASSIGNED,
          toStatus: S.IN_PROGRESS,
          note: 'Technician arrived and began inspection.',
        })
      }
      if (resolvedAt) {
        addEvent(events, issue.id, E.STATUS_CHANGED, staff, resolvedAt, {
          fromStatus: S.IN_PROGRESS,
          toStatus: S.RESOLVED,
          note: 'Work completed and tested on site.',
        })
      }
      if (closedAt) {
        addEvent(events, issue.id, E.STATUS_CHANGED, reporter, closedAt, {
          fromStatus: S.RESOLVED,
          toStatus: S.CLOSED,
          note: 'Confirmed resolved.',
        })
      }
    }

    // One reminder per used chance, except those used by "not fixed". 50 h apart.
    const reminders = escalationLevel - reopenCount
    const hasApplied = reminders === 2 && new Date(lastEscalatedAt) > new Date(ago(48 * HOUR_MS))
    const lastReminderMs = new Date(lastEscalatedAt).getTime() - (hasApplied ? 50 * HOUR_MS : 0)
    for (let n = 1; n <= reminders; n += 1) {
      const sentAt = new Date(lastReminderMs - (reminders - n) * 50 * HOUR_MS)
      const answered = n < reminders || hasApplied
      const reason =
        n === 1
          ? 'The deadline has passed and nobody has told us when this will be fixed.'
          : 'Two more days have passed and it is still the same. Please send someone.'
      escalations.push({
        id: `esc_${escalations.length + 1}`,
        issueId: issue.id,
        kind: K.REMINDER,
        level: n,
        reason,
        createdAt: sentAt.toISOString(),
        ackById: answered ? coord.id : null,
        ackNote: answered ? 'Sorry for the wait. I am following up with the staff.' : null,
        ackAt: answered ? new Date(sentAt.getTime() + 2 * HOUR_MS).toISOString() : null,
      })
      addEvent(events, issue.id, E.ESCALATED, reporter, sentAt.toISOString(), { note: reason })
    }
    if (hasApplied) {
      escalations.push({
        id: `esc_${escalations.length + 1}`,
        issueId: issue.id,
        kind: K.STUDENT_APPLICATION,
        level: 2,
        reason: 'This has been broken for more than a week and it is not safe to use the room.',
        tried: 'I reminded the coordinator twice. Both times I was told that someone would come.',
        wanted: 'Please make sure that a person is sent this week, and tell us the day.',
        createdAt: lastEscalatedAt,
        ackById: null,
        ackNote: null,
        ackAt: null,
      })
      addEvent(events, issue.id, E.ADMIN_ASKED, reporter, lastEscalatedAt, {
        note: 'The student wrote an application.',
      })
      addNotification(
        notifications,
        admin.id,
        N.ESCALATED,
        issue.id,
        'A student wrote to you',
        `${issue.code}: the coordinator's chances are used up. Read the application.`,
        lastEscalatedAt,
        false,
      )
    }
    // One coordinator who needs money, so the admin's desk shows both kinds of message.
    if (reminders === 1 && escalatedL1Created === 4 && !requestCreated) {
      requestCreated = true
      const askedAt = ago(3 * HOUR_MS)
      escalations.push({
        id: `esc_${escalations.length + 1}`,
        issueId: issue.id,
        kind: K.COORDINATOR_REQUEST,
        level: 1,
        need: 'MONEY',
        reason: 'The part must be replaced and costs more than I am allowed to spend myself.',
        createdAt: askedAt,
        ackById: null,
        ackNote: null,
        ackAt: null,
      })
      addEvent(events, issue.id, E.ADMIN_ASKED, coord, askedAt, {
        note: 'The coordinator asked for help: money.',
      })
      addNotification(
        notifications,
        admin.id,
        N.ESCALATED,
        issue.id,
        'A coordinator needs your help',
        `${issue.code}: Money.`,
        askedAt,
        false,
      )
    }

    // Seed "Me too" counts so ≥ 5 issues have count ≥ 3.
    if (idx < 8) {
      // 3 to 7 other students, so the counts differ from issue to issue.
      const supporterIds = Array.from(
        { length: 3 + ((idx * 3) % 5) },
        (_, n) => otherStudents[(idx + 7 + n * 5) % otherStudents.length].id,
      ).filter((id) => id !== reporter.id)
      addAffected(issue.id, supporterIds)
    } else if (idx % 5 === 0) {
      const supporter = otherStudents[(idx + 9) % otherStudents.length]
      if (supporter.id !== reporter.id) addAffected(issue.id, [supporter.id])
    }
  })

  // Sync affectedCount on every issue from affected rows.
  const countByIssue = new Map()
  for (const row of affected) {
    countByIssue.set(row.issueId, (countByIssue.get(row.issueId) ?? 0) + 1)
  }
  for (const issue of issues) {
    issue.affectedCount = countByIssue.get(issue.id) ?? 0
  }

  return { issues, events, comments, escalations, notifications, affected }
}

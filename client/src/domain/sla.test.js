import {
  DAY_MS,
  DEADLINE_CLOCK as CLOCK,
  DEADLINE_STATE as D,
  HOUR_MS,
  ISSUE_STATUS as S,
  MINUTE_MS,
  PRIORITY as P,
} from '@/domain/constants.js'
import {
  formatDuration,
  getDeadlineInfo,
  getResolutionDeadline,
  getVerificationDeadline,
} from '@/domain/sla.js'

// Fixed "now": 21 Dec 2026, 10:00 UTC = 3:30 pm IST (README §15.1).
const NOW = new Date('2026-12-21T10:00:00.000Z')
const hoursAgo = (h) => new Date(NOW.getTime() - h * HOUR_MS).toISOString()

const reported = (ageHours) => ({ status: S.REPORTED, reportedAt: hoursAgo(ageHours) })
const working = (priority, verifiedHoursAgo, status = S.IN_PROGRESS) => ({
  status,
  priority,
  reportedAt: hoursAgo(verifiedHoursAgo + 1),
  verifiedAt: hoursAgo(verifiedHoursAgo),
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(NOW)
})

afterEach(() => {
  vi.useRealTimers()
})

describe('deadlines (README §5.1)', () => {
  it('gives the verification deadline 24 h after reportedAt', () => {
    expect(getVerificationDeadline('2026-12-21T10:00:00.000Z').toISOString()).toBe(
      '2026-12-22T10:00:00.000Z',
    )
  })

  it.each([
    [P.CRITICAL, '2026-12-21T18:00:00.000Z'],
    [P.HIGH, '2026-12-22T10:00:00.000Z'],
    [P.MEDIUM, '2026-12-24T10:00:00.000Z'],
    [P.LOW, '2026-12-28T10:00:00.000Z'],
  ])('gives a %s issue its resolution deadline from verifiedAt', (priority, expected) => {
    expect(getResolutionDeadline('2026-12-21T10:00:00.000Z', priority).toISOString()).toBe(expected)
  })
})

describe('resolution clock (README §5.2)', () => {
  it('is ON_TRACK with an absolute IST due date while more than 25 % remains', () => {
    expect(getDeadlineInfo(working(P.MEDIUM, 0))).toMatchObject({
      clock: CLOCK.RESOLUTION,
      state: D.ON_TRACK,
      label: 'Due 24 Dec, 3:30 pm',
    })
  })

  it('is DUE_SOON at exactly 25 % remaining', () => {
    // MEDIUM is 72 h; 54 h elapsed leaves exactly 18 h = 25 %.
    expect(getDeadlineInfo(working(P.MEDIUM, 54))).toMatchObject({
      state: D.DUE_SOON,
      label: 'Due in 18 h',
    })
  })

  it('is still ON_TRACK 1 ms before reaching 25 %', () => {
    const issue = working(P.MEDIUM, 54)
    issue.verifiedAt = new Date(NOW.getTime() - 54 * HOUR_MS + 1).toISOString()
    expect(getDeadlineInfo(issue).state).toBe(D.ON_TRACK)
  })

  it('is DUE_SOON (not overdue) exactly at the deadline', () => {
    expect(getDeadlineInfo(working(P.MEDIUM, 72))).toMatchObject({
      state: D.DUE_SOON,
      label: 'Due in < 1 min',
    })
  })

  it('is OVERDUE 1 ms after the deadline', () => {
    const issue = working(P.MEDIUM, 72)
    issue.verifiedAt = new Date(NOW.getTime() - 72 * HOUR_MS - 1).toISOString()
    expect(getDeadlineInfo(issue)).toMatchObject({ state: D.OVERDUE, label: 'Overdue by < 1 min' })
  })

  it('labels a long overdue as "Overdue by 2 d 4 h"', () => {
    // HIGH is 24 h; verified 76 h ago means 52 h overdue.
    expect(getDeadlineInfo(working(P.HIGH, 76, S.ASSIGNED))).toMatchObject({
      state: D.OVERDUE,
      label: 'Overdue by 2 d 4 h',
    })
  })

  it('applies to VERIFIED, ASSIGNED and IN_PROGRESS issues', () => {
    for (const status of [S.VERIFIED, S.ASSIGNED, S.IN_PROGRESS]) {
      expect(getDeadlineInfo(working(P.LOW, 0, status)).clock).toBe(CLOCK.RESOLUTION)
    }
  })

  it('recomputes the deadline when the priority changes', () => {
    const issue = working(P.LOW, 10)
    expect(getDeadlineInfo(issue).state).toBe(D.ON_TRACK)
    expect(getDeadlineInfo({ ...issue, priority: P.CRITICAL }).state).toBe(D.OVERDUE)
  })

  it('uses the `now` argument when one is given', () => {
    const later = new Date(NOW.getTime() + 2 * DAY_MS)
    expect(getDeadlineInfo(working(P.HIGH, 0), later).state).toBe(D.OVERDUE)
  })
})

describe('resolved and closed issues (README §5.2)', () => {
  it('is MET when resolved before the deadline', () => {
    const issue = { ...working(P.CRITICAL, 10, S.RESOLVED), resolvedAt: hoursAgo(4) }
    expect(getDeadlineInfo(issue)).toMatchObject({ state: D.MET, label: 'Resolved on time' })
  })

  it('is MET when resolved exactly at the deadline', () => {
    const issue = { ...working(P.CRITICAL, 10, S.CLOSED), resolvedAt: hoursAgo(2) }
    expect(getDeadlineInfo(issue).state).toBe(D.MET)
  })

  it('is MISSED, with how late, when resolved after the deadline', () => {
    // HIGH deadline was 36 h ago; resolved 12 h ago = 1 d late.
    const issue = { ...working(P.HIGH, 60, S.CLOSED), resolvedAt: hoursAgo(12) }
    expect(getDeadlineInfo(issue)).toMatchObject({ state: D.MISSED, label: 'Resolved 1 d late' })
  })

  it('is never OVERDUE once resolved, however late', () => {
    const issue = { ...working(P.CRITICAL, 200, S.RESOLVED), resolvedAt: hoursAgo(100) }
    expect(getDeadlineInfo(issue).state).toBe(D.MISSED)
  })
})

describe('verification clock for REPORTED issues (README §5.2)', () => {
  it('is ON_TRACK at 2 h old, labelled "Awaiting verification"', () => {
    expect(getDeadlineInfo(reported(2))).toMatchObject({
      clock: CLOCK.VERIFICATION,
      clockLabel: 'Awaiting verification',
      state: D.ON_TRACK,
      label: 'Due 22 Dec, 1:30 pm',
    })
  })

  it('is DUE_SOON at 20 h old (4 h of 24 left)', () => {
    expect(getDeadlineInfo(reported(20))).toMatchObject({ state: D.DUE_SOON, label: 'Due in 4 h' })
  })

  it('is OVERDUE at 30 h old', () => {
    expect(getDeadlineInfo(reported(30))).toMatchObject({
      state: D.OVERDUE,
      label: 'Overdue by 6 h',
    })
  })
})

describe('issues with no deadline', () => {
  it.each([S.REJECTED, S.WITHDRAWN])('returns null for %s', (status) => {
    expect(getDeadlineInfo({ ...reported(30), status })).toBeNull()
  })
})

describe('formatDuration (README §5.2 labels)', () => {
  it.each([
    [30 * 1000, '< 1 min'],
    [45 * MINUTE_MS, '45 min'],
    [5 * HOUR_MS + 59 * MINUTE_MS, '5 h'],
    [DAY_MS, '1 d'],
    [2 * DAY_MS + 4 * HOUR_MS, '2 d 4 h'],
  ])('formats %i ms as "%s"', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected)
  })
})

describe('a job that came back as "not fixed" (D-028)', () => {
  it('is due 48 h after it came back, whatever the first deadline was', () => {
    const issue = {
      status: S.ASSIGNED,
      priority: P.HIGH,
      verifiedAt: '2026-12-10T10:00:00.000Z',
      reopenCount: 1,
      lastEscalatedAt: '2026-12-20T10:00:00.000Z',
    }
    const info = getDeadlineInfo(issue, new Date('2026-12-20T12:00:00.000Z'))
    expect(info.deadline.toISOString()).toBe('2026-12-22T10:00:00.000Z')
    expect(info.state).toBe(D.ON_TRACK)
  })
})

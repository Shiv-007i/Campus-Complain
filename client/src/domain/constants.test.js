import {
  CATEGORIES,
  DUE_SOON_FRACTION,
  ESCALATION,
  HAPPY_PATH,
  HOUR_MS,
  ISSUE_STATUS,
  MAX_OPEN_REPORTS,
  PHOTO_LIMITS,
  PRIORITIES,
  PRIORITY,
  REOPEN,
  RESOLUTION_WINDOW_MS,
  ROLE,
  STATUSES,
  TERMINAL_STATUSES,
  TEXT_LIMITS,
  TIMEZONE,
  VERIFICATION_WINDOW_MS,
  CONFIRM_WINDOW_MS,
  isTerminal,
} from '@/domain/constants.js'

describe('statuses (README §4.1)', () => {
  it('lists all eight statuses', () => {
    expect(STATUSES).toEqual([
      'REPORTED',
      'VERIFIED',
      'ASSIGNED',
      'IN_PROGRESS',
      'RESOLVED',
      'CLOSED',
      'REJECTED',
      'WITHDRAWN',
    ])
  })

  it('marks only CLOSED, REJECTED and WITHDRAWN as terminal', () => {
    expect([...TERMINAL_STATUSES].sort()).toEqual(['CLOSED', 'REJECTED', 'WITHDRAWN'])
    expect(isTerminal(ISSUE_STATUS.CLOSED)).toBe(true)
    expect(isTerminal(ISSUE_STATUS.RESOLVED)).toBe(false)
  })

  it('has the six-step happy path in order', () => {
    expect(HAPPY_PATH).toEqual([
      'REPORTED',
      'VERIFIED',
      'ASSIGNED',
      'IN_PROGRESS',
      'RESOLVED',
      'CLOSED',
    ])
  })
})

describe('roles (README §3)', () => {
  it('has the four roles', () => {
    expect(Object.values(ROLE)).toEqual(['STUDENT', 'COORDINATOR', 'STAFF', 'ADMIN'])
  })
})

describe('priorities and SLA windows (README §5.1)', () => {
  it('orders priorities from low to critical', () => {
    expect(PRIORITIES).toEqual(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
  })

  it('gives every priority its resolution window', () => {
    expect(RESOLUTION_WINDOW_MS[PRIORITY.CRITICAL]).toBe(8 * HOUR_MS)
    expect(RESOLUTION_WINDOW_MS[PRIORITY.HIGH]).toBe(24 * HOUR_MS)
    expect(RESOLUTION_WINDOW_MS[PRIORITY.MEDIUM]).toBe(3 * 24 * HOUR_MS)
    expect(RESOLUTION_WINDOW_MS[PRIORITY.LOW]).toBe(7 * 24 * HOUR_MS)
  })

  it('uses a 24 h verification window and the 25 % due-soon threshold', () => {
    expect(VERIFICATION_WINDOW_MS).toBe(24 * HOUR_MS)
    expect(DUE_SOON_FRACTION).toBe(0.25)
  })
})

describe('confirm, reopen and escalation limits (README §4.2, §6)', () => {
  it('allows 72 h to confirm or reopen, and at most 2 reopens', () => {
    expect(CONFIRM_WINDOW_MS).toBe(72 * HOUR_MS)
    expect(REOPEN.MAX_COUNT).toBe(2)
  })

  it('caps escalation at level 2 with a 24 h cooldown', () => {
    expect(ESCALATION.MAX_LEVEL).toBe(2)
    expect(ESCALATION.COOLDOWN_MS).toBe(24 * HOUR_MS)
  })
})

describe('text and photo limits (README §4.2, §6.3, §7, §12.1)', () => {
  it('matches the README lengths', () => {
    expect(TEXT_LIMITS).toMatchObject({
      TITLE_MIN: 8,
      TITLE_MAX: 80,
      DESCRIPTION_MIN: 20,
      DESCRIPTION_MAX: 1000,
      LOCATION_DETAIL_MAX: 80,
      REJECT_NOTE_MIN: 10,
      RESOLUTION_NOTE_MIN: 10,
      REOPEN_REASON_MIN: 20,
      ESCALATION_REASON_MIN: 20,
      ACK_NOTE_MIN: 10,
      COMMENT_MIN: 1,
      COMMENT_MAX: 500,
    })
  })

  it('allows 1 to 3 photos of up to 5 MB each', () => {
    expect(PHOTO_LIMITS.MIN).toBe(1)
    expect(PHOTO_LIMITS.MAX).toBe(3)
    expect(PHOTO_LIMITS.MAX_BYTES).toBe(5 * 1024 * 1024)
    expect(PHOTO_LIMITS.TYPES).toEqual(['image/jpeg', 'image/png', 'image/webp'])
  })

  it('limits a student to 5 open reports', () => {
    expect(MAX_OPEN_REPORTS).toBe(5)
  })
})

describe('categories (README §3.2, §7.4)', () => {
  it('maps each category to its coordinator and icon', () => {
    expect(CATEGORIES.map((c) => [c.id, c.coordinatorId, c.icon])).toEqual([
      ['ELEC', 'CRD-001', 'zap'],
      ['PLMB', 'CRD-002', 'droplet'],
      ['FURN', 'CRD-003', 'armchair'],
      ['HKSP', 'CRD-004', 'sparkles'],
      ['ITNW', 'CRD-005', 'wifi'],
      ['CLEQ', 'CRD-005', 'projector'],
      ['OTHR', 'CRD-005', 'circle-help'],
    ])
  })
})

describe('shared settings', () => {
  it('shows times in IST', () => {
    expect(TIMEZONE).toBe('Asia/Kolkata')
  })

  it('cannot be changed at runtime', () => {
    expect(Object.isFrozen(ISSUE_STATUS)).toBe(true)
    expect(Object.isFrozen(CATEGORIES[0])).toBe(true)
  })
})

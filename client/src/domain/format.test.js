import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/domain/constants.js'
import {
  formatDateTime,
  formatIssueCode,
  formatLocationLabel,
  formatRelative,
  formatShortDateTime,
  isIssueCode,
} from '@/domain/format.js'

// 21 Dec 2026, 16:10 UTC = 9:40 pm IST (README §5.3 example).
const NOW = new Date('2026-12-21T16:10:00.000Z')
const ago = (ms) => new Date(NOW.getTime() - ms).toISOString()
const ahead = (ms) => new Date(NOW.getTime() + ms).toISOString()

describe('formatDateTime (README §5.3)', () => {
  it('shows IST in the "21 Dec 2026, 9:40 pm" format', () => {
    expect(formatDateTime(NOW.toISOString())).toBe('21 Dec 2026, 9:40 pm')
  })

  it('has a short form without the year for deadlines', () => {
    expect(formatShortDateTime('2026-12-23T12:30:00.000Z')).toBe('23 Dec, 6:00 pm')
  })

  it('crosses midnight in IST, not UTC', () => {
    // 20:00 UTC is 1:30 am the next day in IST.
    expect(formatDateTime('2026-12-21T20:00:00.000Z')).toBe('22 Dec 2026, 1:30 am')
  })
})

describe('formatRelative (README §5.3)', () => {
  it.each([
    [ago(20 * 1000), 'just now'],
    [ago(5 * MINUTE_MS), '5 min ago'],
    [ago(3 * HOUR_MS + 40 * MINUTE_MS), '3 h ago'],
    [ago(2 * DAY_MS + 5 * HOUR_MS), '2 d ago'],
    [ahead(2 * DAY_MS), 'in 2 d'],
    [ahead(4 * HOUR_MS), 'in 4 h'],
  ])('formats %s as "%s"', (iso, expected) => {
    expect(formatRelative(iso, NOW)).toBe(expected)
  })
})

describe('issue codes (README §7.7)', () => {
  it('pads the sequence to four digits', () => {
    expect(formatIssueCode(2026, 142)).toBe('CF-2026-0142')
    expect(formatIssueCode(2026, 7)).toBe('CF-2026-0007')
  })

  it('recognises valid codes only', () => {
    expect(isIssueCode('CF-2026-0142')).toBe(true)
    expect(isIssueCode('cf-2026-0142')).toBe(false)
    expect(isIssueCode('CF-26-142')).toBe(false)
  })
})

describe('formatLocationLabel (README §7.3)', () => {
  it('joins the room code and name', () => {
    expect(formatLocationLabel({ code: 'C-204', name: 'Data Science Lab' })).toBe(
      'C-204 · Data Science Lab',
    )
  })

  it('shows just the code when the room has no name', () => {
    expect(formatLocationLabel({ code: 'A-101' })).toBe('A-101')
  })
})

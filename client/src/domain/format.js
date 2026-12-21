/**
 * Display formatting (README §5.3, §7.3, §7.7). Pure functions, no React.
 * All times show in IST whatever the viewer's own timezone is.
 */
import { formatInTimeZone } from 'date-fns-tz'
import {
  DATE_FORMAT,
  DAY_MS,
  HOUR_MS,
  ISSUE_CODE,
  MINUTE_MS,
  TIMEZONE,
} from '@/domain/constants.js'

/** "21 Dec 2026, 9:40 pm" in IST. */
export const formatDateTime = (iso) =>
  formatInTimeZone(new Date(iso), TIMEZONE, DATE_FORMAT.ABSOLUTE)

/** "23 Dec, 6:00 pm" in IST, for deadlines and "available on" lines (§5.2, §6.4). */
export const formatShortDateTime = (iso) =>
  formatInTimeZone(new Date(iso), TIMEZONE, DATE_FORMAT.SHORT)

/** The largest whole unit: "5 min", "3 h", "2 d". */
function coarseDuration(ms) {
  if (ms < HOUR_MS) return `${Math.floor(ms / MINUTE_MS)} min`
  if (ms < DAY_MS) return `${Math.floor(ms / HOUR_MS)} h`
  return `${Math.floor(ms / DAY_MS)} d`
}

/** "just now", "3 h ago" or "in 2 d", relative to `now`. */
export function formatRelative(iso, now = new Date()) {
  const diffMs = new Date(iso).getTime() - new Date(now).getTime()
  const absMs = Math.abs(diffMs)
  if (absMs < MINUTE_MS) return 'just now'
  const duration = coarseDuration(absMs)
  return diffMs < 0 ? `${duration} ago` : `in ${duration}`
}

/** CF-2026-0142 from the year and a running number (§7.7). */
export const formatIssueCode = (year, sequence) =>
  `${ISSUE_CODE.PREFIX}-${year}-${String(sequence).padStart(ISSUE_CODE.SEQUENCE_DIGITS, '0')}`

/** True for a well-formed issue code, e.g. to check a URL parameter. */
export const isIssueCode = (value) => ISSUE_CODE.PATTERN.test(value)

/** "C-204 · Data Science Lab", or just the code when the room has no name (§7.3). */
export const formatLocationLabel = (room) => (room.name ? `${room.code} · ${room.name}` : room.code)

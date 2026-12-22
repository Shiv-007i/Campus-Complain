import { formatInTimeZone } from 'date-fns-tz'
import { TIMEZONE } from '@/domain/constants.js'

const INSTITUTION = import.meta.env.VITE_INSTITUTION_NAME ?? 'Demo Institute of Technology'

/** The newspaper-style strip above the masthead: institution and today's date. */
export default function LoginDateline() {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-night-rule pb-3 text-sm text-night-ink-2">
      <span>{INSTITUTION}</span>
      <span>{formatInTimeZone(new Date(), TIMEZONE, 'EEEE, d MMMM yyyy')}</span>
    </div>
  )
}

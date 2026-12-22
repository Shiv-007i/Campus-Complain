import { formatInTimeZone } from 'date-fns-tz'
import { TIMEZONE } from '@/domain/constants.js'

const INSTITUTION = import.meta.env.VITE_INSTITUTION_NAME ?? 'Demo Institute of Technology'

/** The newspaper-style strip above the masthead: institution and today's date. */
export default function LoginDateline() {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-y-2 border-ink py-2 font-mono text-xs tracking-wide text-ink-2 uppercase">
      <span>{INSTITUTION}</span>
      <span>{formatInTimeZone(new Date(), TIMEZONE, 'EEEE, d MMMM yyyy')}</span>
    </div>
  )
}

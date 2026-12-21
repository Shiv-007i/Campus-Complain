import { Link } from 'react-router'
import { studentComplaintPath } from '@/app/routes.js'
import Timestamp from '@/components/issue/Timestamp.jsx'
import { EVENT_TYPE, STATUS_LABEL } from '@/domain/constants.js'

const EVENT_LABEL = {
  [EVENT_TYPE.CREATED]: 'Reported',
  [EVENT_TYPE.EDITED]: 'Edited',
  [EVENT_TYPE.PRIORITY_CHANGED]: 'Priority changed',
  [EVENT_TYPE.ASSIGNED]: 'Assigned',
  [EVENT_TYPE.ESCALATED]: 'Escalated',
  [EVENT_TYPE.ESCALATION_ACKNOWLEDGED]: 'Escalation acknowledged',
  [EVENT_TYPE.COMMENTED]: 'Comment added',
  [EVENT_TYPE.REOPENED]: 'Reopened',
  [EVENT_TYPE.AUTO_CLOSED]: 'Auto-closed',
}

// A status change reads as the new status ("Verified"); other events use their label.
function eventLabel(event) {
  if (event.type === EVENT_TYPE.STATUS_CHANGED && event.toStatus) {
    return STATUS_LABEL[event.toStatus]
  }
  return EVENT_LABEL[event.type] ?? event.type
}

/** The last five events across the student's own issues (README §13.1). */
export default function RecentActivity({ events, now }) {
  return (
    <section aria-labelledby="activity-heading" className="min-w-0 lg:col-span-5">
      <h2
        id="activity-heading"
        className="border-b border-rule pb-2 font-display text-xl font-semibold text-ink"
      >
        Recent activity
      </h2>
      {events.length === 0 ? (
        <p className="mt-4 text-sm text-ink-2">No recent updates on your complaints yet.</p>
      ) : (
        <ol className="divide-y divide-rule border-b border-rule">
          {events.map((event) => (
            <li key={event.id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Link
                  to={studentComplaintPath(event.issueCode)}
                  className="font-mono text-xs text-accent hover:underline"
                >
                  {event.issueCode}
                </Link>
                <Timestamp iso={event.createdAt} now={now} />
              </div>
              <p className="mt-0.5 text-sm font-medium text-ink">{eventLabel(event)}</p>
              {event.note && <p className="mt-0.5 line-clamp-2 text-xs text-ink-2">{event.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

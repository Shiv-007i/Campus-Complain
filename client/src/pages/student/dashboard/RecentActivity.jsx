import { Link } from 'react-router'
import { studentComplaintPath } from '@/app/routes.js'
import Timestamp from '@/components/issue/Timestamp.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import { EVENT_TYPE, STATUS_LABEL } from '@/domain/constants.js'

const EVENT_LABEL = {
  [EVENT_TYPE.CREATED]: 'Reported',
  [EVENT_TYPE.EDITED]: 'Edited',
  [EVENT_TYPE.PRIORITY_CHANGED]: 'Priority changed',
  [EVENT_TYPE.ASSIGNED]: 'Assigned',
  [EVENT_TYPE.ESCALATED]: 'You asked again',
  [EVENT_TYPE.ESCALATION_ACKNOWLEDGED]: 'Coordinator answered',
  [EVENT_TYPE.ADMIN_ASKED]: 'Sent to the admin',
  [EVENT_TYPE.ADMIN_ANSWERED]: 'Admin answered',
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
    <section aria-labelledby="activity-heading" className="panel min-w-0 p-5 sm:p-6 lg:col-span-5">
      <SectionHead id="activity-heading" title="Recent activity" />
      {events.length === 0 ? (
        <p className="text-ink-2">No recent updates on your complaints yet.</p>
      ) : (
        <ol className="divide-y divide-rule border-t border-rule">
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

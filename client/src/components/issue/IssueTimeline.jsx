import Reveal from '@/components/motion/Reveal.jsx'
import { clsx } from 'clsx'
import {
  ArrowRight,
  Check,
  CheckCheck,
  FilePlus2,
  Flag,
  Gauge,
  MessageSquare,
  Pencil,
  RotateCcw,
  UserRound,
} from 'lucide-react'
import Timestamp from '@/components/issue/Timestamp.jsx'
import {
  EVENT_TYPE as E,
  HAPPY_PATH,
  ROLE_LABEL,
  STATUS_LABEL,
  SYSTEM_ROLE,
} from '@/domain/constants.js'

const EVENT_ICON = {
  [E.CREATED]: FilePlus2,
  [E.EDITED]: Pencil,
  [E.STATUS_CHANGED]: ArrowRight,
  [E.PRIORITY_CHANGED]: Gauge,
  [E.ASSIGNED]: UserRound,
  [E.ESCALATED]: Flag,
  [E.ESCALATION_ACKNOWLEDGED]: CheckCheck,
  [E.ADMIN_ASKED]: Flag,
  [E.ADMIN_ANSWERED]: CheckCheck,
  [E.COMMENTED]: MessageSquare,
  [E.REOPENED]: RotateCcw,
  [E.AUTO_CLOSED]: Check,
}

const EVENT_TITLE = {
  [E.CREATED]: 'Reported',
  [E.EDITED]: 'Edited by the reporter',
  [E.PRIORITY_CHANGED]: 'Priority changed',
  [E.ASSIGNED]: 'Assigned',
  [E.ESCALATED]: 'Student asked again',
  [E.ESCALATION_ACKNOWLEDGED]: 'Coordinator answered',
  [E.ADMIN_ASKED]: 'Sent to the admin',
  [E.ADMIN_ANSWERED]: 'Admin answered',
  [E.COMMENTED]: 'Comment',
  [E.REOPENED]: 'Reopened: not fixed',
  [E.AUTO_CLOSED]: 'Closed automatically after 72 h',
}

const eventTitle = (event) =>
  event.type === E.STATUS_CHANGED ? STATUS_LABEL[event.toStatus] : EVENT_TITLE[event.type]

const actorText = (actor) =>
  actor.role === SYSTEM_ROLE ? ROLE_LABEL.SYSTEM : `${actor.name} · ${ROLE_LABEL[actor.role]}`

/** Happy-path statuses the issue has not reached yet, shown as hollow steps (§13.1). */
function upcomingSteps(status) {
  const index = HAPPY_PATH.indexOf(status)
  return index === -1 ? [] : HAPPY_PATH.slice(index + 1)
}

/**
 * Vertical history of an issue, oldest first (README §13.1).
 * Past events reveal in turn (180 ms, §14.7); future happy-path steps are hollow and muted.
 */
export default function IssueTimeline({ events, status, now = new Date() }) {
  const future = upcomingSteps(status)
  return (
    <Reveal as="ol" className="flex flex-col" stagger={0.08} y={10}>
      {events.map((event, index) => {
        const Icon = EVENT_ICON[event.type]
        const isLast = index === events.length - 1 && future.length === 0
        return (
          <li key={event.id} className="relative flex gap-3 pb-5">
            {!isLast && (
              <span aria-hidden="true" className="absolute top-7 bottom-0 left-3 w-px bg-rule" />
            )}
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-accent bg-surface text-accent">
              <Icon aria-hidden="true" className="size-3.5" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="font-medium text-ink">{eventTitle(event)}</p>
              <p className="text-sm text-ink-2">{actorText(event.actor)}</p>
              {event.note && <p className="mt-1 text-sm text-ink">{event.note}</p>}
              <Timestamp iso={event.createdAt} now={now} />
            </div>
          </li>
        )
      })}
      {future.map((step, index) => (
        <li key={step} className="relative flex gap-3 pb-5 last:pb-0">
          {index < future.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute top-7 bottom-0 left-3 w-px border-l border-dashed border-rule-strong"
            />
          )}
          <span
            aria-hidden="true"
            className={clsx('size-6 shrink-0 rounded-full border border-dashed border-rule-strong')}
          />
          <p className="pt-0.5 text-ink-3">
            {STATUS_LABEL[step]}
            <span className="sr-only"> (upcoming)</span>
          </p>
        </li>
      ))}
    </Reveal>
  )
}

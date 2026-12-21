import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import ActionsPanel from '@/components/issue/ActionsPanel.jsx'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import CommentsThread from '@/components/issue/CommentsThread.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import PhotoPlaceholder from '@/components/issue/PhotoPlaceholder.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Timestamp from '@/components/issue/Timestamp.jsx'
import AppShell from '@/components/layout/AppShell.jsx'
import { STUDENT_NAV } from '@/components/layout/studentNav.js'
import Dialog from '@/components/ui/Dialog.jsx'
import { ACTION, CATEGORIES, PRIORITY_LABEL } from '@/domain/constants.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import { buildDemoIssue } from '@/pages/dev/demoIssue.js'

const LABEL =
  'text-sm font-semibold tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]'

/**
 * Static Issue detail page (README §13.1) for demo issue #4, viewed by its reporter.
 * Everything shown comes from domain/: the deadline from sla.js, the actions from
 * lifecycle.js, the escalation line from escalation.js. P1-20 builds the real page.
 */
export default function IssueDetailMockup() {
  const [now] = useState(() => new Date())
  const [{ issue, events, comments, reporter, staff }] = useState(() => buildDemoIssue(now))
  const [photoOpen, setPhotoOpen] = useState(false)
  const category = CATEGORIES.find((c) => c.id === issue.categoryId)
  const canComment = getAvailableActions(issue, reporter, now).includes(ACTION.COMMENT)

  return (
    <AppShell
      navItems={STUDENT_NAV}
      currentPath={ROUTES.STUDENT_COMPLAINTS}
      institution={import.meta.env.VITE_INSTITUTION_NAME}
      userName={reporter.name}
      unreadCount={2}
      notificationsPath={ROUTES.STUDENT_NOTIFICATIONS}
    >
      <Link
        to={ROUTES.STUDENT_COMPLAINTS}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        My complaints
      </Link>

      <header className="mt-2 border-b border-rule pb-6">
        <p className="font-mono text-sm text-ink-2">{issue.code}</p>
        <h1 className="mt-1 font-display text-[1.75rem] leading-[1.15] font-semibold tracking-[-0.01em] text-ink sm:text-[2.25rem]">
          {issue.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <StatusBadge status={issue.status} />
          <PriorityMark priority={issue.priority} />
          <DeadlineMeter issue={issue} now={now} />
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        {/* Phones stack Actions, then the report, then the timeline (README §14.5).
            Desktop puts Actions and the timeline in the right column. */}
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <ActionsPanel issue={issue} viewer={reporter} now={now} />
        </div>

        <div className="flex flex-col gap-8 lg:col-span-7 lg:row-span-2 lg:row-start-1">
          <section aria-labelledby="photos-heading">
            <h2 id="photos-heading" className={LABEL}>
              Photos (1)
            </h2>
            <button
              type="button"
              onClick={() => setPhotoOpen(true)}
              aria-label="Enlarge photo 1 of 1"
              className="mt-3 block w-full max-w-md text-left"
            >
              <PhotoPlaceholder categoryId={issue.categoryId} />
            </button>
          </section>

          <section aria-labelledby="description-heading">
            <h2 id="description-heading" className={LABEL}>
              Description
            </h2>
            <p className="mt-2 max-w-[65ch] text-ink">{issue.description}</p>
          </section>

          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className={LABEL}>
              Details
            </h2>
            <dl className="mt-3 grid gap-x-6 gap-y-4 border-t border-rule pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-ink-2">Location</dt>
                <dd className="text-ink">{issue.location.label}</dd>
                <dd className="text-sm text-ink-2">{issue.location.detail}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Category</dt>
                <dd className="inline-flex items-center gap-1.5 text-ink">
                  <CategoryIcon categoryId={issue.categoryId} className="size-4 text-ink-2" />
                  {category.name}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Assigned to</dt>
                <dd className="text-ink">
                  {staff.name} · {staff.trade}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Urgency you suggested</dt>
                <dd className="text-ink">{PRIORITY_LABEL[issue.urgency]}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Me too</dt>
                <dd className="text-ink">{issue.affectedCount} students say this affects them</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Reported</dt>
                <dd>
                  <Timestamp iso={issue.reportedAt} now={now} />
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="flex flex-col gap-8 lg:col-span-5 lg:col-start-8 lg:row-start-2">
          <section aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className={LABEL}>
              Status timeline
            </h2>
            <div className="mt-4">
              <IssueTimeline events={events} status={issue.status} now={now} />
            </div>
          </section>
          <CommentsThread comments={comments} viewer={reporter} canComment={canComment} now={now} />
        </div>
      </div>

      <Dialog open={photoOpen} onClose={() => setPhotoOpen(false)} title="Photo 1 of 1">
        <PhotoPlaceholder categoryId={issue.categoryId} />
      </Dialog>
    </AppShell>
  )
}

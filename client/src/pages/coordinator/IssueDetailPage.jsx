import { ArrowLeft, Flag } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ROUTES, coordinatorIssuePath } from '@/app/routes.js'
import ActionsPanel from '@/components/issue/ActionsPanel.jsx'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import CommentsThread from '@/components/issue/CommentsThread.jsx'
import CoordinatorActionDialogs from '@/components/issue/CoordinatorActionDialogs.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import PhotoGallery from '@/components/issue/PhotoGallery.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Timestamp from '@/components/issue/Timestamp.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { ACTION, PRIORITY_LABEL } from '@/domain/constants.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import { useAuth } from '@/hooks/useAuth.js'
import {
  useAckEscalation,
  useAddComment,
  useIssue,
  useIssues,
  useTransitionIssue,
} from '@/hooks/useIssues.js'
import { useStaff } from '@/hooks/useMeta.js'

export default function CoordinatorIssueDetailPage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { data: issue, isLoading, isError, error, refetch } = useIssue(code)
  const { data: staffList = [] } = useStaff(true)
  const { data: openIssuesRes } = useIssues({ scope: 'public', pageSize: 50 })
  const transitionMutation = useTransitionIssue(code)
  const ackMutation = useAckEscalation(code)
  const commentMutation = useAddComment(code)
  const showToast = useToast()
  const [now] = useState(() => new Date())
  const [activeDialog, setActiveDialog] = useState(null)

  if (isLoading) {
    return (
      <SkeletonGroup className="flex flex-col gap-6">
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-80 lg:col-span-7" />
          <Skeleton className="h-80 lg:col-span-5" />
        </div>
      </SkeletonGroup>
    )
  }

  if (isError || !issue) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          to={ROUTES.COORDINATOR_ISSUES}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Issue queue
        </Link>
        <Card title="Could not load issue">
          <p className="text-sm text-ink-2">{error?.message ?? 'Issue not found.'}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      </div>
    )
  }

  const canComment = getAvailableActions(issue, user, now).includes(ACTION.COMMENT)
  const unacked = (issue.escalations ?? []).filter((e) => !e.ackAt)

  return (
    <div>
      <Link
        to={ROUTES.COORDINATOR_ISSUES}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Issue queue
      </Link>

      <header className="mt-2 border-b border-rule pb-6">
        <p className="font-mono text-sm text-ink-2">{issue.code}</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
          {issue.title}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <StatusBadge status={issue.status} />
          {issue.priority ? (
            <PriorityMark priority={issue.priority} />
          ) : (
            <span className="text-sm text-ink-2">Priority not set</span>
          )}
          <DeadlineMeter issue={issue} now={now} />
          {unacked.length > 0 && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-danger">
              <Flag aria-hidden="true" className="size-4" />
              Unacknowledged escalation (L{issue.escalationLevel})
            </span>
          )}
        </div>
        {issue.duplicateOfCode && (
          <p className="mt-3 text-sm text-ink-2">
            Duplicate of{' '}
            <Link
              to={coordinatorIssuePath(issue.duplicateOfCode)}
              className="font-mono text-accent underline"
            >
              {issue.duplicateOfCode}
            </Link>
            .
          </p>
        )}
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <ActionsPanel issue={issue} viewer={user} now={now} onAction={setActiveDialog} />
        </div>

        <div className="flex flex-col gap-8 lg:col-span-7 lg:row-span-2 lg:row-start-1">
          <section aria-labelledby="photos-heading">
            <h2 id="photos-heading" className="label-caps mb-3">
              Photos ({issue.photos.length})
            </h2>
            <PhotoGallery photos={issue.photos} categoryId={issue.categoryId} />
          </section>

          <section aria-labelledby="description-heading">
            <h2 id="description-heading" className="label-caps">
              Description
            </h2>
            <p className="mt-2 max-w-prose text-ink">{issue.description}</p>
          </section>

          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className="label-caps">
              Details
            </h2>
            <dl className="mt-3 grid gap-x-6 gap-y-4 border-t border-rule pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-ink-2">Reporter</dt>
                <dd className="text-ink">{issue.reporter?.name ?? '—'}</dd>
                {issue.reporter?.identifier && (
                  <dd className="font-mono text-xs text-ink-2">
                    {issue.reporter.identifier}
                    {issue.reporter.section ? ` · ${issue.reporter.section}` : ''}
                    {issue.reporter.hostelRoom ? ` · ${issue.reporter.hostelRoom}` : ''}
                  </dd>
                )}
              </div>
              <div>
                <dt className="text-sm text-ink-2">Location</dt>
                <dd className="text-ink">{issue.location.label}</dd>
                {issue.location.detail && (
                  <dd className="text-sm text-ink-2">{issue.location.detail}</dd>
                )}
              </div>
              <div>
                <dt className="text-sm text-ink-2">Category</dt>
                <dd className="inline-flex items-center gap-1.5 text-ink">
                  <CategoryIcon categoryId={issue.categoryId} className="size-4 text-ink-2" />
                  {issue.categoryName}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Assigned to</dt>
                <dd className="text-ink">
                  {issue.assignee
                    ? `${issue.assignee.name} · ${issue.assignee.trade}`
                    : 'Unassigned'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Student urgency</dt>
                <dd className="text-ink">{PRIORITY_LABEL[issue.urgency]}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Me too count</dt>
                <dd className="text-ink">{issue.affectedCount}</dd>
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
            <h2 id="timeline-heading" className="label-caps">
              Status timeline
            </h2>
            <div className="mt-4">
              <IssueTimeline events={issue.events} status={issue.status} now={now} />
            </div>
          </section>
          <CommentsThread
            comments={issue.comments}
            viewer={user}
            canComment={canComment}
            now={now}
            isSubmitting={commentMutation.isPending}
            onSubmitComment={(body) => commentMutation.mutateAsync(body)}
          />
        </div>
      </div>

      <CoordinatorActionDialogs
        issue={issue}
        activeDialog={activeDialog}
        onClose={() => setActiveDialog(null)}
        staffList={staffList}
        duplicateCandidates={openIssuesRes?.data ?? []}
        pending={transitionMutation.isPending || ackMutation.isPending}
        onTransition={async (payload) => {
          await transitionMutation.mutateAsync(payload)
          showToast(`Updated ${issue.code} to ${payload.to}.`)
        }}
        onAckEscalation={async (payload) => {
          await ackMutation.mutateAsync(payload)
          showToast('Escalation acknowledged.')
        }}
      />
    </div>
  )
}

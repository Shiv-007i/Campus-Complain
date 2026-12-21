import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import ActionsPanel from '@/components/issue/ActionsPanel.jsx'
import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import CommentsThread from '@/components/issue/CommentsThread.jsx'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import PhotoGallery from '@/components/issue/PhotoGallery.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import StudentResolutionDialogs from '@/components/issue/StudentResolutionDialogs.jsx'
import Timestamp from '@/components/issue/Timestamp.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import {
  ACTION,
  ISSUE_STATUS as S,
  PRIORITIES,
  PRIORITY_LABEL,
  TEXT_LIMITS,
} from '@/domain/constants.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import { useAuth } from '@/hooks/useAuth.js'
import {
  useAddComment,
  useEditIssue,
  useEscalateIssue,
  useIssue,
  useToggleMeToo,
  useTransitionIssue,
} from '@/hooks/useIssues.js'

const URGENCY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

export default function StudentIssueDetailPage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { data: issue, isLoading, isError, error, refetch } = useIssue(code)
  const addCommentMutation = useAddComment(code)
  const editMutation = useEditIssue(code)
  const escalateMutation = useEscalateIssue(code)
  const transitionMutation = useTransitionIssue(code)
  const meTooMutation = useToggleMeToo()
  const showToast = useToast()
  const [now] = useState(() => new Date())
  const [activeDialog, setActiveDialog] = useState(null)
  const [withdrawNote, setWithdrawNote] = useState('')
  const [editDraft, setEditDraft] = useState({
    title: '',
    description: '',
    locationDetail: '',
    urgency: 'MEDIUM',
  })
  const [dialogError, setDialogError] = useState(null)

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
          to={ROUTES.STUDENT_COMPLAINTS}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          My complaints
        </Link>
        <Card title="Could not load complaint">
          <p className="text-sm text-ink-2">
            {error?.message ?? 'This complaint could not be found.'}
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      </div>
    )
  }

  const canComment = getAvailableActions(issue, user, now).includes(ACTION.COMMENT)
  const isOwnIssue = issue.reporterId === user.id

  const handleAction = async (action) => {
    setDialogError(null)
    if (action === ACTION.ME_TOO) {
      try {
        const res = await meTooMutation.mutateAsync(issue.code)
        showToast(res.viewerAffected ? 'Added "Me too".' : 'Removed "Me too".')
      } catch (err) {
        showToast(err?.message ?? 'Could not update "Me too".', { tone: 'error' })
      }
      return
    }
    if (action === ACTION.EDIT) {
      setEditDraft({
        title: issue.title,
        description: issue.description,
        locationDetail: issue.location.detail ?? '',
        urgency: issue.urgency,
      })
      setActiveDialog(ACTION.EDIT)
      return
    }
    if (action === ACTION.WITHDRAW) {
      setWithdrawNote('')
      setActiveDialog(ACTION.WITHDRAW)
      return
    }
    if (action === ACTION.ESCALATE || action === ACTION.CONFIRM_FIX || action === ACTION.REOPEN) {
      setActiveDialog(action)
    }
  }

  const submitEdit = async (event) => {
    event.preventDefault()
    setDialogError(null)
    try {
      await editMutation.mutateAsync(editDraft)
      setActiveDialog(null)
      showToast('Complaint updated.')
    } catch (err) {
      setDialogError(err?.message ?? 'Could not update complaint.')
    }
  }

  const submitWithdraw = async (event) => {
    event.preventDefault()
    setDialogError(null)
    try {
      await transitionMutation.mutateAsync({
        to: S.WITHDRAWN,
        note: withdrawNote.trim() || undefined,
      })
      setActiveDialog(null)
      showToast('Complaint withdrawn.')
    } catch (err) {
      setDialogError(err?.message ?? 'Could not withdraw complaint.')
    }
  }

  return (
    <div>
      <Link
        to={ROUTES.STUDENT_COMPLAINTS}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        My complaints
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
            <span className="text-sm text-ink-2">Priority not set yet</span>
          )}
          <DeadlineMeter issue={issue} now={now} />
        </div>
        {issue.duplicateOfCode && (
          <p className="mt-3 text-sm text-ink-2">
            Marked as duplicate of{' '}
            <Link
              to={studentComplaintPath(issue.duplicateOfCode)}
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
          <ActionsPanel issue={issue} viewer={user} now={now} onAction={handleAction} />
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
                <dt className="text-sm text-ink-2">Reported by</dt>
                <dd className="text-ink">
                  {isOwnIssue && issue.reporter
                    ? `${issue.reporter.name} (you)`
                    : 'Reported by a student'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Assigned to</dt>
                <dd className="text-ink">
                  {issue.assignee
                    ? `${issue.assignee.name} · ${issue.assignee.trade}`
                    : 'Not assigned yet'}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Suggested urgency</dt>
                <dd className="text-ink">{PRIORITY_LABEL[issue.urgency]}</dd>
              </div>
              <div>
                <dt className="text-sm text-ink-2">Me too</dt>
                <dd className="text-ink">
                  {issue.affectedCount === 0
                    ? 'No one else has said this affects them yet'
                    : `${issue.affectedCount} ${issue.affectedCount === 1 ? 'student says' : 'students say'} this affects them`}
                </dd>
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
            isSubmitting={addCommentMutation.isPending}
            onSubmitComment={(body) => addCommentMutation.mutateAsync(body)}
          />
        </div>
      </div>

      <Dialog
        open={activeDialog === ACTION.EDIT}
        onClose={() => setActiveDialog(null)}
        title="Edit complaint"
      >
        <form onSubmit={submitEdit} className="flex flex-col gap-4">
          {dialogError && (
            <p role="alert" className="text-sm font-medium text-danger">
              {dialogError}
            </p>
          )}
          <FormField label="Title">
            {(field) => (
              <Input
                {...field}
                value={editDraft.title}
                maxLength={TEXT_LIMITS.TITLE_MAX}
                onChange={(e) => setEditDraft({ ...editDraft, title: e.target.value })}
              />
            )}
          </FormField>
          <FormField label="Description">
            {(field) => (
              <Textarea
                {...field}
                rows={4}
                value={editDraft.description}
                maxLength={TEXT_LIMITS.DESCRIPTION_MAX}
                onChange={(e) => setEditDraft({ ...editDraft, description: e.target.value })}
              />
            )}
          </FormField>
          <FormField label="Location detail (optional)">
            {(field) => (
              <Input
                {...field}
                value={editDraft.locationDetail}
                maxLength={TEXT_LIMITS.LOCATION_DETAIL_MAX}
                onChange={(e) => setEditDraft({ ...editDraft, locationDetail: e.target.value })}
              />
            )}
          </FormField>
          <SegmentedControl
            legend="Suggested urgency"
            name="edit-urgency"
            options={URGENCY_OPTIONS}
            value={editDraft.urgency}
            onChange={(urgency) => setEditDraft({ ...editDraft, urgency })}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setActiveDialog(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={editMutation.isPending}>
              Save changes
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={activeDialog === ACTION.WITHDRAW}
        onClose={() => setActiveDialog(null)}
        title="Withdraw complaint?"
      >
        <form onSubmit={submitWithdraw} className="flex flex-col gap-4">
          <p className="text-sm text-ink-2">
            Withdrawing marks this report as closed. You cannot undo this action.
          </p>
          {dialogError && (
            <p role="alert" className="text-sm font-medium text-danger">
              {dialogError}
            </p>
          )}
          <FormField label="Reason (optional)">
            {(field) => (
              <Textarea
                {...field}
                rows={3}
                value={withdrawNote}
                onChange={(e) => setWithdrawNote(e.target.value)}
              />
            )}
          </FormField>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setActiveDialog(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={transitionMutation.isPending}>
              Withdraw report
            </Button>
          </div>
        </form>
      </Dialog>
      <StudentResolutionDialogs
        issue={issue}
        activeDialog={activeDialog}
        onClose={() => setActiveDialog(null)}
        pending={escalateMutation.isPending || transitionMutation.isPending}
        onEscalate={async (reason) => {
          await escalateMutation.mutateAsync(reason)
          showToast('Issue escalated.')
        }}
        onConfirmFix={async () => {
          await transitionMutation.mutateAsync({ to: S.CLOSED })
          showToast('Complaint closed.')
        }}
        onReopen={async ({ note, photo }) => {
          await transitionMutation.mutateAsync({ to: S.ASSIGNED, note, photo })
          showToast('Complaint reopened and returned to the assignee.')
        }}
      />
    </div>
  )
}

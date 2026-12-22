import Reveal from '@/components/motion/Reveal.jsx'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import ActionsPanel from '@/components/issue/ActionsPanel.jsx'
import AdminMessages from '@/components/issue/AdminMessages.jsx'
import CommentsThread from '@/components/issue/CommentsThread.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import StudentResolutionDialogs from '@/components/issue/StudentResolutionDialogs.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { ACTION, ESCALATION_KIND, ISSUE_STATUS as S } from '@/domain/constants.js'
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
import ApplicationDialog from '@/pages/student/issue/ApplicationDialog.jsx'
import ConfirmFixDialog from '@/pages/student/issue/ConfirmFixDialog.jsx'
import EditDialog from '@/pages/student/issue/EditDialog.jsx'
import IssueFacts from '@/pages/student/issue/IssueFacts.jsx'
import IssueHeader from '@/pages/student/issue/IssueHeader.jsx'
import { useNow } from '@/hooks/useNow.js'
import WithdrawDialog from '@/pages/student/issue/WithdrawDialog.jsx'

// Actions that open a dialog; "Me too" and comments act in place.
const DIALOG_ACTIONS = [
  ACTION.EDIT,
  ACTION.WITHDRAW,
  ACTION.ESCALATE,
  ACTION.APPLY_TO_ADMIN,
  ACTION.CONFIRM_FIX,
  ACTION.REOPEN,
]

function BackLink() {
  const { state } = useLocation()
  return (
    <Link
      to={state?.back ?? ROUTES.STUDENT_COMPLAINTS}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent hover:underline"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      My complaints
    </Link>
  )
}

/** A student's view of one issue: own, or another student's without the reporter (§13.1). */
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
  const now = useNow()
  const [activeDialog, setActiveDialog] = useState(null)
  const closeDialog = () => setActiveDialog(null)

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
        <BackLink />
        <Card title="Could not load complaint" headingLevel="h1">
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

  const handleAction = async (action) => {
    if (DIALOG_ACTIONS.includes(action)) {
      setActiveDialog(action)
      return
    }
    if (action === ACTION.ME_TOO) {
      try {
        const res = await meTooMutation.mutateAsync(issue.code)
        showToast(res.viewerAffected ? 'Added "Me too".' : 'Removed "Me too".')
      } catch (err) {
        showToast(err?.message ?? 'Could not update "Me too".', { tone: 'error' })
      }
    }
  }

  return (
    <div>
      <BackLink />
      <IssueHeader issue={issue} now={now} />

      {/* Phones show actions first, then the report, then the timeline (README §14.5). */}
      <Reveal
        className="mt-8 grid gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start"
        stagger={0.1}
      >
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <ActionsPanel issue={issue} viewer={user} now={now} onAction={handleAction} />
        </div>

        <div className="panel flex flex-col gap-8 p-5 sm:p-6 lg:col-span-7 lg:row-span-2 lg:row-start-1">
          <AdminMessages issue={issue} now={now} />
          <IssueFacts issue={issue} isOwnIssue={issue.reporterId === user.id} now={now} />
        </div>

        <div className="panel flex flex-col gap-8 p-5 sm:p-6 lg:col-span-5 lg:col-start-8 lg:row-start-2">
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
      </Reveal>

      {/* Each dialog shows its own error when a request fails, and closes on success. */}
      <EditDialog
        issue={issue}
        open={activeDialog === ACTION.EDIT}
        onClose={closeDialog}
        pending={editMutation.isPending}
        onSave={async (draft) => {
          await editMutation.mutateAsync(draft)
          closeDialog()
          showToast('Complaint updated.')
        }}
      />
      <WithdrawDialog
        open={activeDialog === ACTION.WITHDRAW}
        onClose={closeDialog}
        pending={transitionMutation.isPending}
        onWithdraw={async (note) => {
          await transitionMutation.mutateAsync({ to: S.WITHDRAWN, note })
          closeDialog()
          showToast('Complaint withdrawn.')
        }}
      />
      <ConfirmFixDialog
        open={activeDialog === ACTION.CONFIRM_FIX}
        onClose={closeDialog}
        pending={transitionMutation.isPending}
        onConfirmFix={async (review) => {
          await transitionMutation.mutateAsync({ to: S.CLOSED, ...review })
          showToast('Complaint closed. Thank you for checking.')
        }}
      />
      <ApplicationDialog
        open={activeDialog === ACTION.APPLY_TO_ADMIN}
        issue={issue}
        onClose={closeDialog}
        pending={escalateMutation.isPending}
        onSend={async (application) => {
          await escalateMutation.mutateAsync(application)
          showToast('Your application is with the admin.')
        }}
      />
      <StudentResolutionDialogs
        issue={issue}
        activeDialog={activeDialog}
        onClose={closeDialog}
        pending={escalateMutation.isPending || transitionMutation.isPending}
        onEscalate={async (reason) => {
          await escalateMutation.mutateAsync({ kind: ESCALATION_KIND.REMINDER, reason })
          showToast('Reminder sent. The coordinator has 48 hours.')
        }}
        onReopen={async ({ note, photo }) => {
          await transitionMutation.mutateAsync({ to: S.ASSIGNED, note, photo })
          showToast('Sent back. The coordinator has 48 hours.')
        }}
      />
    </div>
  )
}

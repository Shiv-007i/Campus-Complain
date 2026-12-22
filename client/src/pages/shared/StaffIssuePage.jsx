import Reveal from '@/components/motion/Reveal.jsx'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { ISSUES_PATH, ROUTES } from '@/app/routes.js'
import ActionsPanel from '@/components/issue/ActionsPanel.jsx'
import AdminMessages from '@/components/issue/AdminMessages.jsx'
import CommentsThread from '@/components/issue/CommentsThread.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { ACTION, ROLE, STATUSES, STATUS_LABEL, isTerminal } from '@/domain/constants.js'
import { getAvailableActions } from '@/domain/lifecycle.js'
import { useAuth } from '@/hooks/useAuth.js'
import {
  useAckEscalation,
  useAddComment,
  useChangePriority,
  useEscalateIssue,
  useIssue,
  useIssues,
  useTransitionIssue,
} from '@/hooks/useIssues.js'
import { useStaff } from '@/hooks/useMeta.js'
import AckDialog from '@/pages/shared/issue/AckDialog.jsx'
import AskAdminDialog from '@/pages/shared/issue/AskAdminDialog.jsx'
import PriorityDialog from '@/pages/shared/issue/PriorityDialog.jsx'
import AssignDialog from '@/pages/shared/issue/AssignDialog.jsx'
import IssueFacts from '@/pages/shared/issue/IssueFacts.jsx'
import IssueHeader from '@/pages/shared/issue/IssueHeader.jsx'
import RejectDialog from '@/pages/shared/issue/RejectDialog.jsx'
import ResolveDialog from '@/pages/shared/issue/ResolveDialog.jsx'
import StartDialog from '@/pages/shared/issue/StartDialog.jsx'
import { useNow } from '@/hooks/useNow.js'
import VerifyDialog from '@/pages/shared/issue/VerifyDialog.jsx'

// An original must still be open (§4.2).
const OPEN_STATUSES = STATUSES.filter((status) => !isTerminal(status)).join(',')

function BackLink({ role }) {
  const isStaff = role === ROLE.STAFF
  const { state } = useLocation()
  return (
    <Link
      to={state?.back ?? (isStaff ? ROUTES.STAFF_HOME : ISSUES_PATH[role])}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent hover:underline"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {isStaff ? 'Work list' : 'Issue queue'}
    </Link>
  )
}

/**
 * One issue for the people handling it: coordinators, maintenance staff and admins.
 * The actions panel offers only what the shared rules allow that person (§3.1, §4.2).
 */
export default function StaffIssuePage() {
  const { code } = useParams()
  const { user } = useAuth()
  const { data: issue, isLoading, isError, error, refetch } = useIssue(code)
  // Only the people who assign and reject need these lists; the API refuses staff.
  const manages = user.role !== ROLE.STAFF
  const { data: staffList = [] } = useStaff(manages)
  const { data: openIssuesRes } = useIssues(
    { scope: 'public', status: OPEN_STATUSES, pageSize: 100 },
    { enabled: manages },
  )
  const transitionMutation = useTransitionIssue(code)
  const escalateMutation = useEscalateIssue(code)
  const ackMutation = useAckEscalation(code)
  const priorityMutation = useChangePriority(code)
  const commentMutation = useAddComment(code)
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
        <BackLink role={user.role} />
        <Card title="Could not load issue" headingLevel="h1">
          <p className="text-sm text-ink-2">{error?.message ?? 'Issue not found.'}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      </div>
    )
  }

  const canComment = getAvailableActions(issue, user, now).includes(ACTION.COMMENT)
  // Every action dialog shares these: the issue, closing, the busy state and the transition call.
  const dialogProps = {
    issue,
    onClose: closeDialog,
    pending: transitionMutation.isPending || ackMutation.isPending,
    onTransition: async (payload) => {
      await transitionMutation.mutateAsync(payload)
      showToast(`${issue.code} is now ${STATUS_LABEL[payload.to]}.`)
    },
  }

  return (
    <div>
      <BackLink role={user.role} />
      <IssueHeader issue={issue} now={now} />

      <Reveal
        className="mt-8 grid gap-6 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start"
        stagger={0.1}
      >
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <ActionsPanel issue={issue} viewer={user} now={now} onAction={setActiveDialog} />
        </div>

        <div className="panel flex flex-col gap-8 p-5 sm:p-6 lg:col-span-7 lg:row-span-2 lg:row-start-1">
          <AdminMessages issue={issue} now={now} />
          <IssueFacts issue={issue} now={now} />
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
            isSubmitting={commentMutation.isPending}
            onSubmitComment={(body) => commentMutation.mutateAsync(body)}
          />
        </div>
      </Reveal>

      <VerifyDialog open={activeDialog === ACTION.VERIFY} {...dialogProps} />
      <RejectDialog
        open={activeDialog === ACTION.REJECT}
        candidates={openIssuesRes?.data ?? []}
        {...dialogProps}
      />
      <AssignDialog
        open={activeDialog === ACTION.ASSIGN || activeDialog === ACTION.REASSIGN}
        reassign={activeDialog === ACTION.REASSIGN}
        staffList={staffList}
        {...dialogProps}
      />
      <StartDialog open={activeDialog === ACTION.START} {...dialogProps} />
      <ResolveDialog open={activeDialog === ACTION.RESOLVE} {...dialogProps} />
      <PriorityDialog
        open={activeDialog === ACTION.CHANGE_PRIORITY}
        issue={issue}
        onClose={closeDialog}
        pending={priorityMutation.isPending}
        onChangePriority={async (payload) => {
          await priorityMutation.mutateAsync(payload)
          showToast('Priority and deadline changed.')
        }}
      />
      <AckDialog
        open={activeDialog === ACTION.ACKNOWLEDGE_ESCALATION}
        viewer={user}
        {...dialogProps}
        onAck={async (payload) => {
          await ackMutation.mutateAsync(payload)
          showToast('Answer sent.')
        }}
      />
      <AskAdminDialog
        open={activeDialog === ACTION.ASK_ADMIN}
        onClose={closeDialog}
        pending={escalateMutation.isPending}
        onAsk={async (request) => {
          await escalateMutation.mutateAsync(request)
          showToast('The admin has your request.')
        }}
      />
    </div>
  )
}

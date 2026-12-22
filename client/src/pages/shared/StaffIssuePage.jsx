import Reveal from '@/components/motion/Reveal.jsx'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import ActionsPanel from '@/components/issue/ActionsPanel.jsx'
import CommentsThread from '@/components/issue/CommentsThread.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { ACTION } from '@/domain/constants.js'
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
import AckDialog from '@/pages/coordinator/issue/AckDialog.jsx'
import AssignDialog from '@/pages/coordinator/issue/AssignDialog.jsx'
import IssueFacts from '@/pages/coordinator/issue/IssueFacts.jsx'
import IssueHeader from '@/pages/coordinator/issue/IssueHeader.jsx'
import RejectDialog from '@/pages/coordinator/issue/RejectDialog.jsx'
import ResolveDialog from '@/pages/coordinator/issue/ResolveDialog.jsx'
import StartDialog from '@/pages/coordinator/issue/StartDialog.jsx'
import VerifyDialog from '@/pages/coordinator/issue/VerifyDialog.jsx'

function BackLink() {
  return (
    <Link
      to={ROUTES.COORDINATOR_ISSUES}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-accent hover:underline"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Issue queue
    </Link>
  )
}

/** Coordinator view of one issue, with the §4.2 action forms (README §13.1). */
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
  // Every action dialog shares these: the issue, closing, the busy state and the transition call.
  const dialogProps = {
    issue,
    onClose: closeDialog,
    pending: transitionMutation.isPending || ackMutation.isPending,
    onTransition: async (payload) => {
      await transitionMutation.mutateAsync(payload)
      showToast(`Updated ${issue.code} to ${payload.to}.`)
    },
  }

  return (
    <div>
      <BackLink />
      <IssueHeader issue={issue} now={now} />

      <Reveal className="mt-8 grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]" stagger={0.1}>
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
          <ActionsPanel issue={issue} viewer={user} now={now} onAction={setActiveDialog} />
        </div>

        <div className="flex flex-col gap-8 lg:col-span-7 lg:row-span-2 lg:row-start-1">
          <IssueFacts issue={issue} now={now} />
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
      <AckDialog
        open={activeDialog === ACTION.ACKNOWLEDGE_ESCALATION}
        {...dialogProps}
        onAck={async (payload) => {
          await ackMutation.mutateAsync(payload)
          showToast('Escalation acknowledged.')
        }}
      />
    </div>
  )
}

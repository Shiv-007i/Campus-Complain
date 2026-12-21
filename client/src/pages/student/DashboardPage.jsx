import TraceOutline from '@/components/motion/TraceOutline.jsx'
import RollText from '@/components/motion/RollText.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import CountUp from '@/components/motion/CountUp.jsx'
import { formatInTimeZone } from 'date-fns-tz'
import { FilePlus2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { TIMEZONE } from '@/domain/constants.js'
import { useAuth } from '@/hooks/useAuth.js'
import { useStudentDashboard } from '@/hooks/useDashboard.js'
import { useToggleMeToo } from '@/hooks/useIssues.js'
import AroundCampus from '@/pages/student/dashboard/AroundCampus.jsx'
import AttentionList from '@/pages/student/dashboard/AttentionList.jsx'
import RecentActivity from '@/pages/student/dashboard/RecentActivity.jsx'

function DashboardSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-20 w-full" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <Skeleton className="h-64 lg:col-span-7" />
        <Skeleton className="h-64 lg:col-span-5" />
      </div>
    </SkeletonGroup>
  )
}

/** The four counts from README §13.1; a number turns accent or danger only when it needs action. */
function Counts({ counts }) {
  const items = [
    ['Open', counts.open, 'text-ink'],
    ['Needs your action', counts.needsAction, counts.needsAction > 0 ? 'text-accent' : 'text-ink'],
    ['Overdue', counts.overdue, counts.overdue > 0 ? 'text-danger' : 'text-ink'],
    ['Closed this month', counts.closedThisMonth, 'text-ink'],
  ]
  return (
    <dl className="grid grid-cols-2 divide-y divide-rule border-y border-rule sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      {items.map(([label, value, tone]) => (
        <div key={label} className="px-4 py-4 sm:px-5">
          <dt className="label-caps">{label}</dt>
          <dd
            className={`mt-1 font-display text-4xl leading-none font-medium tracking-tight ${tone}`}
          >
            <CountUp value={value} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Student home (README §13.1). */
export default function StudentDashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, isError, error, refetch } = useStudentDashboard()
  const meTooMutation = useToggleMeToo()
  const showToast = useToast()
  const [now] = useState(() => new Date())

  const firstName = user?.name?.split(' ')[0] ?? 'Student'
  const todayLabel = formatInTimeZone(now, TIMEZONE, 'EEEE, d MMMM yyyy')

  const handleMeToo = async (issue) => {
    try {
      const result = await meTooMutation.mutateAsync(issue.code)
      showToast(
        result.viewerAffected
          ? `Added "Me too" on ${issue.code}.`
          : `Removed "Me too" from ${issue.code}.`,
      )
    } catch (err) {
      showToast(err?.message ?? 'Could not update "Me too".', { tone: 'error' })
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={todayLabel}
        title={`Good day, ${firstName}`}
        subtitle={
          user?.hostelRoom
            ? `${user.section} · Hostel ${user.hostelRoom}`
            : (user?.section ?? 'Track your complaints and campus updates.')
        }
        actions={
          <Link
            to={ROUTES.STUDENT_REPORT}
            className="trace-trigger roll-trigger inline-flex min-h-11 items-center gap-2 rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink transition-transform hover:bg-accent/90 active:scale-[0.97]"
          >
            <FilePlus2 aria-hidden="true" className="size-4" />
            <RollText>Report an issue</RollText>
            <TraceOutline />
          </Link>
        }
      />

      {isLoading && <DashboardSkeleton />}

      {isError && (
        <Card title="Could not load dashboard">
          <p className="text-sm text-ink-2">
            {error?.message ?? 'Something went wrong while loading your summary.'}
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}

      {data && (
        <Reveal className="flex flex-col gap-8">
          <Counts counts={data.counts} />
          <div className="grid gap-8 lg:grid-cols-12">
            <AttentionList items={data.attention} />
            <RecentActivity events={data.recentActivity} now={now} />
          </div>
          <AroundCampus
            issues={data.aroundCampus}
            now={now}
            onMeToo={handleMeToo}
            pending={meTooMutation.isPending}
          />
        </Reveal>
      )}
    </div>
  )
}

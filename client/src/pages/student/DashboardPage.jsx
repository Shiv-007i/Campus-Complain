import Reveal from '@/components/motion/Reveal.jsx'
import { formatInTimeZone } from 'date-fns-tz'
import { FilePlus2 } from 'lucide-react'
import { useState } from 'react'
import { ROUTES } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import Figures from '@/components/ui/Figures.jsx'
import LoadError from '@/components/ui/LoadError.jsx'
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

/** The four counts from README §13.1; a number is coloured only when it needs action. */
function Counts({ counts }) {
  return (
    <Figures
      items={[
        { label: 'Open', value: counts.open },
        { label: 'Needs your action', value: counts.needsAction, tone: 'action' },
        { label: 'Overdue', value: counts.overdue, tone: 'alert' },
        { label: 'Closed this month', value: counts.closedThisMonth },
      ]}
    />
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
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={todayLabel}
        title={`Good day, ${firstName}`}
        subtitle={
          user?.hostelRoom
            ? `${user.section} · Hostel ${user.hostelRoom}`
            : (user?.section ?? 'Track your complaints and campus updates.')
        }
        actions={
          <ButtonLink to={ROUTES.STUDENT_REPORT} Icon={FilePlus2}>
            Report an issue
          </ButtonLink>
        }
      />

      {isLoading && <DashboardSkeleton />}

      {isError && (
        <LoadError title="Could not load the dashboard" error={error} onRetry={refetch} />
      )}

      {data && (
        <Reveal className="flex flex-col gap-10">
          <Counts counts={data.counts} />
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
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

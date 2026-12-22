import { formatInTimeZone } from 'date-fns-tz'
import { CheckCheck } from 'lucide-react'
import { Link } from 'react-router'
import { issuePathForRole } from '@/app/routes.js'
import Timestamp from '@/components/issue/Timestamp.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Badge from '@/components/ui/Badge.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { TIMEZONE } from '@/domain/constants.js'
import { useNow } from '@/hooks/useNow.js'
import { useAuth } from '@/hooks/useAuth.js'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from '@/hooks/useNotifications.js'

function groupByDay(items) {
  const groups = new Map()
  for (const item of items) {
    const dayKey = formatInTimeZone(new Date(item.createdAt), TIMEZONE, 'EEEE, d MMMM yyyy')
    if (!groups.has(dayKey)) groups.set(dayKey, [])
    groups.get(dayKey).push(item)
  }
  return Array.from(groups.entries())
}

/** One notifications page for every role; links open that role's issue page (§13.1). */
export default function NotificationsPage() {
  const { user } = useAuth()
  const { data: response, isLoading, isSuccess, isError, error, refetch } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const showToast = useToast()
  const now = useNow()

  const items = response?.data ?? []
  const unreadCount = response?.meta?.unreadCount ?? 0
  const grouped = groupByDay(items)

  const handleMarkAll = async () => {
    try {
      await markAllRead.mutateAsync()
      showToast('All notifications marked as read.')
    } catch (err) {
      showToast(err?.message ?? 'Could not mark notifications as read.', { tone: 'error' })
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Notifications"
        subtitle={
          !isSuccess
            ? undefined
            : unreadCount > 0
              ? `${unreadCount} unread ${unreadCount === 1 ? 'update' : 'updates'}.`
              : 'You are caught up on every update.'
        }
        actions={
          unreadCount > 0 && (
            <Button variant="secondary" loading={markAllRead.isPending} onClick={handleMarkAll}>
              <CheckCheck aria-hidden="true" className="size-4" />
              Mark all as read
            </Button>
          )
        }
      />

      {isLoading && (
        <SkeletonGroup className="flex flex-col gap-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-20 w-full" />
          ))}
        </SkeletonGroup>
      )}

      {isError && (
        <Card title="Could not load notifications">
          <p className="text-sm text-ink-2">{error?.message ?? 'Please try again.'}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}

      {!isLoading && !isError && items.length === 0 && (
        <EmptyState title="No notifications yet">
          Updates about verification, assignments, comments and resolutions will appear here.
        </EmptyState>
      )}

      {!isLoading && !isError && grouped.length > 0 && (
        <div className="flex flex-col gap-8">
          {grouped.map(([day, list]) => (
            <section key={day} aria-label={day}>
              <h2 className="label-caps pb-2">{day}</h2>
              <ul className="panel divide-y divide-rule overflow-hidden">
                {list.map((item) => (
                  <li
                    key={item.id}
                    className={`flex flex-col gap-2 px-5 py-4 transition-colors duration-200 hover:bg-surface-2/50 sm:flex-row sm:items-start sm:justify-between ${
                      item.read ? '' : 'bg-accent/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {!item.read && <Badge tone="accent">Unread</Badge>}
                        <p className="text-sm font-medium text-ink">{item.title}</p>
                        {item.issueCode && (
                          <Link
                            to={issuePathForRole(user.role, item.issueCode)}
                            onClick={() => !item.read && markRead.mutate(item.id)}
                            className="-my-3 inline-flex min-h-11 items-center font-mono text-xs text-accent underline-offset-4 hover:underline"
                          >
                            {item.issueCode}
                          </Link>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-ink-2">{item.body}</p>
                      <div className="mt-1">
                        <Timestamp iso={item.createdAt} now={now} />
                      </div>
                    </div>
                    {!item.read && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="-ml-3 min-h-11 self-start sm:ml-0"
                        loading={markRead.isPending && markRead.variables === item.id}
                        onClick={() => markRead.mutate(item.id)}
                      >
                        Mark read
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

import { formatInTimeZone } from 'date-fns-tz'
import { CheckCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { issuePathForRole } from '@/app/routes.js'
import Timestamp from '@/components/issue/Timestamp.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { TIMEZONE } from '@/domain/constants.js'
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
  const { data: response, isLoading, isError, error, refetch } = useNotifications()
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  const showToast = useToast()
  const [now] = useState(() => new Date())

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
          unreadCount > 0
            ? `${unreadCount} unread ${unreadCount === 1 ? 'update' : 'updates'}.`
            : 'You are caught up on every update.'
        }
        actions={
          unreadCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              loading={markAllRead.isPending}
              onClick={handleMarkAll}
            >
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
                        {!item.read && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-accent bg-surface-2 px-2 py-0.5 text-xs font-medium text-accent">
                            Unread
                          </span>
                        )}
                        <p className="text-sm font-medium text-ink">{item.title}</p>
                        {item.issueCode && (
                          <Link
                            to={issuePathForRole(user.role, item.issueCode)}
                            onClick={() => !item.read && markRead.mutate(item.id)}
                            className="font-mono text-xs text-accent underline-offset-4 hover:underline"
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
                        className="-ml-3 self-start sm:ml-0"
                        disabled={markRead.isPending}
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

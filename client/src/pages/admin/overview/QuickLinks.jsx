import { Building2, ChartLine, Download, Users } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes.js'
import { issuesCsvUrl } from '@/services/api/analytics.js'

const LINKS = [
  { to: ROUTES.ADMIN_PEOPLE, label: 'People', text: 'Accounts and passwords', Icon: Users },
  {
    to: ROUTES.ADMIN_CAMPUS,
    label: 'Campus setup',
    text: 'Categories and places',
    Icon: Building2,
  },
  { to: ROUTES.ADMIN_ANALYTICS, label: 'Analytics', text: 'Trends and deadlines', Icon: ChartLine },
]

/** The admin's other jobs, one step away. `days` is the period of the CSV file. */
export default function QuickLinks({ days }) {
  const links = [
    ...LINKS,
    {
      href: issuesCsvUrl(days),
      label: 'Download CSV',
      text: `Issues of the last ${days} days`,
      Icon: Download,
    },
  ]
  return (
    <nav aria-label="Administration" className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {links.map(({ label, text, Icon, ...target }) => {
        const Tag = target.href ? 'a' : Link
        return (
          <Tag key={label} {...target} className="panel lift flex items-center gap-4 p-4">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-accent" />
            <span>
              <span className="block font-medium text-ink">{label}</span>
              <span className="block text-sm text-ink-2">{text}</span>
            </span>
          </Tag>
        )
      })}
    </nav>
  )
}

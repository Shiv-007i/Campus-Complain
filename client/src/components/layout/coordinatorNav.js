import { Bell, ChartLine, LayoutDashboard, ListFilter } from 'lucide-react'
import { ROUTES } from '@/app/routes.js'

export const COORDINATOR_NAV = Object.freeze([
  { to: ROUTES.COORDINATOR_HOME, label: 'Dashboard', short: 'Home', Icon: LayoutDashboard },
  { to: ROUTES.COORDINATOR_ISSUES, label: 'Issue queue', short: 'Queue', Icon: ListFilter },
  { to: ROUTES.COORDINATOR_ANALYTICS, label: 'Analytics', short: 'Analytics', Icon: ChartLine },
  { to: ROUTES.COORDINATOR_NOTIFICATIONS, label: 'Notifications', short: 'Alerts', Icon: Bell },
])

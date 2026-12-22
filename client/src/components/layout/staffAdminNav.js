import {
  Bell,
  Building2,
  ChartLine,
  LayoutDashboard,
  ListFilter,
  Users,
  Wrench,
} from 'lucide-react'
import { ROUTES } from '@/app/routes.js'

export const STAFF_NAV = Object.freeze([
  { to: ROUTES.STAFF_HOME, label: 'Work list', short: 'Work', Icon: Wrench },
  { to: ROUTES.STAFF_NOTIFICATIONS, label: 'Notifications', short: 'Alerts', Icon: Bell },
])

export const ADMIN_NAV = Object.freeze([
  { to: ROUTES.ADMIN_HOME, label: 'Overview', short: 'Home', Icon: LayoutDashboard },
  { to: ROUTES.ADMIN_ISSUES, label: 'All issues', short: 'Issues', Icon: ListFilter },
  { to: ROUTES.ADMIN_ANALYTICS, label: 'Analytics', short: 'Analytics', Icon: ChartLine },
  { to: ROUTES.ADMIN_PEOPLE, label: 'People', short: 'People', Icon: Users },
  { to: ROUTES.ADMIN_CAMPUS, label: 'Campus setup', short: 'Campus', Icon: Building2 },
])

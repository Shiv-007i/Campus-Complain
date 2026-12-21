import { Bell, FilePlus2, House, ListChecks } from 'lucide-react'
import { ROUTES } from '@/app/routes.js'

/**
 * Student navigation, shared by the sidebar and the mobile bottom bar (README §14.5).
 * `short` is the label under the icon in the bottom bar.
 */
export const STUDENT_NAV = Object.freeze([
  { to: ROUTES.STUDENT_HOME, label: 'Home', short: 'Home', Icon: House },
  { to: ROUTES.STUDENT_REPORT, label: 'Report an issue', short: 'Report', Icon: FilePlus2 },
  { to: ROUTES.STUDENT_COMPLAINTS, label: 'My complaints', short: 'Complaints', Icon: ListChecks },
  { to: ROUTES.STUDENT_NOTIFICATIONS, label: 'Notifications', short: 'Alerts', Icon: Bell },
])

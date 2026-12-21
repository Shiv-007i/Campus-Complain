import { ShieldCheck, Wrench } from 'lucide-react'
import { ROUTES } from '@/app/routes.js'

// Staff and admin have their own home until their real screens arrive in Phase 4 (D-015).
export const STAFF_NAV = Object.freeze([
  { to: ROUTES.STAFF_HOME, label: 'Work list', short: 'Work', Icon: Wrench },
])

export const ADMIN_NAV = Object.freeze([
  { to: ROUTES.ADMIN_HOME, label: 'Administration', short: 'Admin', Icon: ShieldCheck },
])

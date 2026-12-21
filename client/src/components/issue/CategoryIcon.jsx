import { Armchair, CircleHelp, Droplet, Projector, Sparkles, Wifi, Zap } from 'lucide-react'
import { CATEGORIES } from '@/domain/constants.js'

// Category icon names come from domain/constants.js (README §7.4).
const ICONS = {
  zap: Zap,
  droplet: Droplet,
  armchair: Armchair,
  sparkles: Sparkles,
  wifi: Wifi,
  projector: Projector,
  'circle-help': CircleHelp,
}

/** The lucide icon for a category id, decorative by default. */
export default function CategoryIcon({ categoryId, className }) {
  const category = CATEGORIES.find((c) => c.id === categoryId)
  const Icon = ICONS[category?.icon] ?? CircleHelp
  return <Icon aria-hidden="true" className={className} />
}

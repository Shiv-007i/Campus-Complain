import { Construction } from 'lucide-react'
import PageHeader from '@/components/layout/PageHeader.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import { ROLE } from '@/domain/constants.js'
import { useAuth } from '@/hooks/useAuth.js'

// What each role will get, and what happens meanwhile (README §2.2, §22.4, D-015).
const COPY = {
  [ROLE.STAFF]: {
    eyebrow: 'Maintenance staff',
    title: 'Your work list',
    heading: 'The staff work list arrives in Phase 4',
    body: 'Until then, the coordinator for your category records progress on the issues assigned to you.',
  },
  [ROLE.ADMIN]: {
    eyebrow: 'Administration',
    title: 'Administration',
    heading: 'Admin tools arrive in Phase 4',
    body: 'Managing users, categories and locations, and campus analytics, are planned for Phase 4.',
  },
}

/** Home page for roles whose own screens are not built yet. */
export default function ComingSoon() {
  const { user } = useAuth()
  const copy = COPY[user?.role] ?? COPY[ROLE.STAFF]
  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow={copy.eyebrow} title={copy.title} />
      <EmptyState icon={Construction} title={copy.heading}>
        {copy.body}
      </EmptyState>
    </div>
  )
}

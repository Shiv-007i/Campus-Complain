import { Inbox } from 'lucide-react'
import { useState } from 'react'
import Badge from '@/components/ui/Badge.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import EmptyState from '@/components/ui/EmptyState.jsx'
import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

const BADGES = [
  ['neutral', 'Electrical'],
  ['accent', 'Level 1'],
  ['warning', 'Due soon'],
  ['danger', 'Overdue'],
]

export default function ContentSheet() {
  const [loading, setLoading] = useState(true)

  return (
    <DesignSection
      id="content"
      title="Badges, cards, empty and loading states"
      intro="Every page shows loading, empty, error and success states (README §11). Loading uses grey placeholders shaped like the content; empty states always offer a next step."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Badges">
          <ul className="flex flex-wrap gap-2">
            {BADGES.map(([tone, text]) => (
              <li key={tone}>
                <Badge tone={tone}>{text}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Card with an action"
          actions={
            <Button variant="ghost" size="sm">
              View all
            </Button>
          }
        >
          <p className="text-ink-2">
            Cards are 1 px bordered panels with a 4 px radius and no shadow. A titled card is a
            labelled section.
          </p>
        </Card>

        <Card
          title="Loading"
          actions={
            <Button variant="secondary" size="sm" onClick={() => setLoading((value) => !value)}>
              {loading ? 'Show loaded' : 'Show loading'}
            </Button>
          }
        >
          {loading ? (
            <SkeletonGroup label="Loading recent activity" className="flex flex-col gap-4">
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </SkeletonGroup>
          ) : (
            <ul className="flex flex-col gap-4">
              <li>
                <p className="text-ink">CF-2026-0118 moved to In progress</p>
                <p className="text-sm text-ink-2">Ravi Kumar · 2 d ago</p>
              </li>
              <li>
                <p className="text-ink">Comment on CF-2026-0118</p>
                <p className="text-sm text-ink-2">Meera Joshi · 1 d ago</p>
              </li>
              <li>
                <p className="text-ink">CF-2026-0121 verified as High priority</p>
                <p className="text-sm text-ink-2">Meera Joshi · 5 h ago</p>
              </li>
            </ul>
          )}
        </Card>

        <EmptyState
          icon={Inbox}
          title="No closed complaints yet"
          action={<Button variant="secondary">See open complaints</Button>}
        >
          Complaints appear here once they are closed, rejected or withdrawn.
        </EmptyState>
      </div>
    </DesignSection>
  )
}

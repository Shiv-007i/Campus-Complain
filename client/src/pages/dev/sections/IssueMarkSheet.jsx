import { useState } from 'react'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import { PRIORITIES, STATUSES } from '@/domain/constants.js'
import { deadlineSamples } from '@/pages/dev/sampleIssues.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

const LABEL =
  'text-sm font-semibold tracking-[0.04em] text-ink-2 [font-variant-caps:all-small-caps]'

export default function IssueMarkSheet() {
  // One fixed "now" per visit, so every sample is measured against the same moment.
  const [now] = useState(() => new Date())

  return (
    <DesignSection
      id="marks"
      title="Status, priority and deadline marks"
      intro="Each mark pairs a shape or icon with words, so nothing depends on colour alone. Deadline states are computed live by domain/sla.js."
    >
      <div className="grid gap-8 lg:grid-cols-3">
        <div>
          <h3 className={LABEL}>Status × 8</h3>
          <ul className="mt-3 flex flex-col items-start gap-2">
            {STATUSES.map((status) => (
              <li key={status}>
                <StatusBadge status={status} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={LABEL}>Priority × 4</h3>
          <ul className="mt-3 flex flex-col gap-3">
            {PRIORITIES.map((priority) => (
              <li key={priority}>
                <PriorityMark priority={priority} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={LABEL}>Deadline × 5 (+ verification clock)</h3>
          <dl className="mt-3 flex flex-col gap-3">
            {deadlineSamples(now).map(({ name, issue }) => (
              <div key={name}>
                <dt className="font-mono text-xs text-ink-2">{name}</dt>
                <dd>
                  <DeadlineMeter issue={issue} now={now} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </DesignSection>
  )
}

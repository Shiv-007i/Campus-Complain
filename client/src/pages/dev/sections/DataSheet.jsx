import { useState } from 'react'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import StatusBadge from '@/components/issue/StatusBadge.jsx'
import Button from '@/components/ui/Button.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import Table from '@/components/ui/Table.jsx'
import Tabs from '@/components/ui/Tabs.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { ISSUE_STATUS as S, PHOTO_LIMITS, PRIORITY as P, isTerminal } from '@/domain/constants.js'
import { reportIssueSchema } from '@/domain/schemas.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

// A few fictional rows, only to show the table; real lists arrive in P1-19.
const ROWS = [
  {
    code: 'CF-2026-0118',
    title: 'Ceiling fan grinding and wobbling',
    place: 'C-204 · Data Science Lab',
    status: S.IN_PROGRESS,
    priority: P.MEDIUM,
  },
  {
    code: 'CF-2026-0121',
    title: 'Tap leaking all night',
    place: 'H1-2-WR · Floor washroom',
    status: S.VERIFIED,
    priority: P.HIGH,
  },
  {
    code: 'CF-2026-0124',
    title: 'Projector shows no signal',
    place: 'B-G-SEM · Seminar hall',
    status: S.REPORTED,
    priority: null,
  },
  {
    code: 'CF-2026-0097',
    title: 'Broken bench in the corridor',
    place: 'A-1-COR · Corridor',
    status: S.CLOSED,
    priority: P.LOW,
  },
]
const COLUMNS = [
  { key: 'code', header: 'Code', className: 'font-mono whitespace-nowrap' },
  { key: 'title', header: 'Title' },
  { key: 'place', header: 'Location', className: 'text-ink-2' },
  { key: 'status', header: 'Status', render: (row) => <StatusBadge status={row.status} /> },
  {
    key: 'priority',
    header: 'Priority',
    render: (row) =>
      row.priority ? (
        <PriorityMark priority={row.priority} />
      ) : (
        <span className="text-ink-2">Not set</span>
      ),
  },
]
const TABS = [
  { value: 'open', label: 'Open', filter: (row) => !isTerminal(row.status) },
  { value: 'closed', label: 'Closed', filter: (row) => isTerminal(row.status) },
  { value: 'all', label: 'All', filter: () => true },
].map((tab) => ({ ...tab, count: ROWS.filter(tab.filter).length }))
const photosSchema = reportIssueSchema.shape.photos

export default function DataSheet() {
  const [tab, setTab] = useState('open')
  const [photos, setPhotos] = useState([])
  const [photoError, setPhotoError] = useState(null)
  const showToast = useToast()
  const rows = ROWS.filter(TABS.find((t) => t.value === tab).filter)

  // Uses the same zod rule as the report form (README §7.1: 1–3 images, ≤ 5 MB each).
  const changePhotos = (next) => {
    setPhotos(next)
    const result = photosSchema.safeParse(next)
    setPhotoError(result.success ? null : result.error.issues[0].message)
  }

  return (
    <DesignSection
      id="data"
      title="Tabs, tables, toasts and file upload"
      intro="Use the arrow keys to move between tabs. The table scrolls inside its frame on narrow screens. Photo rules come from the shared report-form schema."
    >
      <Tabs label="Sample complaints" tabs={TABS} value={tab} onChange={setTab}>
        <Table
          caption="Sample complaints"
          columns={COLUMNS}
          rows={rows}
          rowKey={(row) => row.code}
        />
      </Tabs>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => showToast('Comment posted.')}>
          Success toast
        </Button>
        <Button
          variant="secondary"
          onClick={() => showToast('Demo data was reset.', { tone: 'info' })}
        >
          Info toast
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            showToast('Could not post the comment. Check your connection and try again.', {
              tone: 'error',
            })
          }
        >
          Error toast
        </Button>
      </div>

      <div className="mt-8 max-w-xl">
        <FileDrop
          label="Photos"
          hint={`${PHOTO_LIMITS.MIN} to ${PHOTO_LIMITS.MAX} images, JPG, PNG or WebP, up to ${PHOTO_LIMITS.MAX_BYTES / (1024 * 1024)} MB each.`}
          accept={PHOTO_LIMITS.TYPES}
          maxFiles={PHOTO_LIMITS.MAX}
          files={photos}
          error={photoError}
          onAdd={(added) => changePhotos([...photos, ...added].slice(0, PHOTO_LIMITS.MAX))}
          onRemove={(index) => changePhotos(photos.filter((_, i) => i !== index))}
        />
      </div>
    </DesignSection>
  )
}

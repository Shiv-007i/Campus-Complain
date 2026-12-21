import { useState } from 'react'
import EscalationPanel from '@/components/issue/EscalationPanel.jsx'
import IssueCard from '@/components/issue/IssueCard.jsx'
import IssueRow from '@/components/issue/IssueRow.jsx'
import IssueTimeline from '@/components/issue/IssueTimeline.jsx'
import LocationPicker from '@/components/issue/LocationPicker.jsx'
import PhotoGallery from '@/components/issue/PhotoGallery.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { DAY_MS, HOUR_MS, ISSUE_STATUS as S, PRIORITY as P, ROLE } from '@/domain/constants.js'
import { buildDemoIssue } from '@/pages/dev/demoIssue.js'
import DesignSection from '@/pages/dev/sections/DesignSection.jsx'

// Minimal sample location tree only for the /_design specimen; real data arrives in P1-12.
const SAMPLE_LOCATIONS = [
  {
    id: 'blk_c',
    code: 'C',
    name: 'Lab Complex C',
    floors: [
      {
        id: 'fl_c_1',
        label: '1',
        rooms: [{ id: 'rm_c_101', code: 'C-101', name: 'Programming Lab 1' }],
      },
      {
        id: 'fl_c_2',
        label: '2',
        rooms: [
          { id: 'rm_c_204', code: 'C-204', name: 'Data Science Lab' },
          { id: 'rm_c_205', code: 'C-205', name: 'AI Workshop' },
        ],
      },
    ],
  },
  {
    id: 'blk_h1',
    code: 'H1',
    name: "Boys' Hostel H1",
    floors: [
      {
        id: 'fl_h1_2',
        label: '2',
        rooms: [
          { id: 'rm_h1_214', code: 'H1-214', name: 'Room 214' },
          { id: 'rm_h1_2_wr', code: 'H1-2-WR', name: 'Floor washroom' },
        ],
      },
    ],
  },
]

const SAMPLE_PHOTOS = [
  { id: 'ph_1', url: 'demo:ELEC', kind: 'REPORT' },
  { id: 'ph_2', url: 'demo:ELEC', kind: 'RESOLUTION' },
]

export default function IssueComponentsSheet() {
  const [now] = useState(() => new Date())
  const [{ issue, events, reporter }] = useState(() => buildDemoIssue(now))
  const [location, setLocation] = useState({ blockId: '', floorId: '', roomId: '' })
  const showToast = useToast()

  const ago = (ms) => new Date(now.getTime() - ms).toISOString()
  const eligibleIssue = {
    ...issue,
    id: 'iss_elig',
    code: 'CF-2026-0119',
    title: 'Corridor tube light not turning on',
    status: S.REPORTED,
    priority: null,
    reportedAt: ago(30 * HOUR_MS),
    verifiedAt: null,
    escalationLevel: 0,
    lastEscalatedAt: null,
  }
  const upcomingIssue = {
    ...issue,
    id: 'iss_wait',
    code: 'CF-2026-0120',
    title: 'Projector cable loose in seminar hall',
    status: S.ASSIGNED,
    priority: P.HIGH,
    verifiedAt: ago(19 * HOUR_MS),
    escalationLevel: 0,
    lastEscalatedAt: null,
    location: { label: 'B-G-SEM · Seminar Hall' },
  }
  const viewer = { id: reporter.id, role: ROLE.STUDENT }

  return (
    <DesignSection
      id="issue-components"
      title="Issue components"
      intro="Rows, cards, timelines, escalation panels, cascading location pickers and photo galleries. Rules come strictly from domain/."
    >
      <div className="flex flex-col gap-10">
        <div>
          <h3 className="label-caps">IssueRow (desktop table)</h3>
          <div
            role="region"
            aria-label="Sample issue rows"
            tabIndex={0}
            className="mt-3 overflow-x-auto rounded-md border border-rule bg-surface"
          >
            <table className="w-full min-w-[52rem] border-collapse">
              <caption className="sr-only">Sample issue rows</caption>
              <thead>
                <tr className="border-b border-rule bg-surface-2">
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Code
                  </th>
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Title
                  </th>
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Location
                  </th>
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Status
                  </th>
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Priority
                  </th>
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Deadline
                  </th>
                  <th scope="col" className="label-caps px-4 py-2 text-left">
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                <IssueRow issue={issue} now={now} />
                <IssueRow issue={eligibleIssue} now={now} />
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h3 className="label-caps">IssueCard (mobile &amp; dashboard)</h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <IssueCard issue={issue} now={now} />
            <IssueCard issue={upcomingIssue} now={now} />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="label-caps">IssueTimeline (with hollow future steps)</h3>
            <div className="mt-3 rounded-md border border-rule bg-surface p-4">
              <IssueTimeline events={events} status={issue.status} now={now} />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div>
              <h3 className="label-caps">EscalationPanel</h3>
              <div className="mt-3 flex flex-col gap-4 rounded-md border border-rule bg-surface p-4">
                <div>
                  <p className="mb-1.5 font-mono text-xs text-ink-2">Eligible now</p>
                  <EscalationPanel
                    issue={eligibleIssue}
                    viewer={viewer}
                    now={now}
                    onEscalate={() =>
                      showToast('Escalation dialog opens in P1-21.', { tone: 'info' })
                    }
                  />
                </div>
                <div className="border-t border-rule pt-4">
                  <p className="mb-1.5 font-mono text-xs text-ink-2">Cooldown active</p>
                  <EscalationPanel issue={issue} viewer={viewer} now={now} />
                </div>
                <div className="border-t border-rule pt-4">
                  <p className="mb-1.5 font-mono text-xs text-ink-2">Not yet overdue</p>
                  <EscalationPanel
                    issue={{ ...upcomingIssue, verifiedAt: ago(2 * DAY_MS) }}
                    viewer={viewer}
                    now={now}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="label-caps">PhotoGallery (click to enlarge)</h3>
              <div className="mt-3">
                <PhotoGallery photos={SAMPLE_PHOTOS} categoryId="ELEC" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="label-caps">LocationPicker (cascading Block → Floor → Room)</h3>
          <div className="mt-3 rounded-md border border-rule bg-surface p-4">
            <LocationPicker locations={SAMPLE_LOCATIONS} value={location} onChange={setLocation} />
          </div>
        </div>
      </div>
    </DesignSection>
  )
}

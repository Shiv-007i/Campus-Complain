import { clsx } from 'clsx'
import SectionHead from '@/components/ui/SectionHead.jsx'
import Table from '@/components/ui/Table.jsx'
import { coordinatorDesks } from '@/pages/admin/overview/coordinatorDesks.js'

const number = 'font-mono tabular-nums'
const COLUMNS = [
  {
    key: 'name',
    header: 'Coordinator',
    render: (desk) => (
      <>
        <span className={clsx('block font-medium', desk.id === 'none' && 'text-danger')}>
          {desk.name}
        </span>
        <span className="block text-ink-2">{desk.categories.join(', ')}</span>
      </>
    ),
  },
  { key: 'awaiting', header: 'To verify', align: 'right', className: number },
  { key: 'open', header: 'Open', align: 'right', className: number },
  {
    key: 'overdue',
    header: 'Overdue',
    align: 'right',
    className: number,
    render: (desk) => (
      <span className={clsx(desk.overdue > 0 && 'font-semibold text-danger')}>{desk.overdue}</span>
    ),
  },
]

/** Which coordinator's desk is falling behind. `reported` is the /issues answer. */
export default function DesksPanel({ categories, workload, reported }) {
  return (
    <section aria-labelledby="desks-heading" className="panel min-w-0 p-5 sm:p-6 lg:col-span-7">
      <SectionHead id="desks-heading" title="Coordinator desks">
        <span className="text-sm text-ink-2">Most overdue first</span>
      </SectionHead>
      {categories.length === 0 ? (
        <p className="text-ink-2">Add a category in Campus setup to give a coordinator work.</p>
      ) : (
        <Table
          caption="Waiting, open and overdue issues per coordinator"
          framed={false}
          columns={COLUMNS}
          rows={coordinatorDesks(categories, workload, reported.data)}
          rowKey={(desk) => desk.id}
          minWidth="xl:min-w-[26rem]"
        />
      )}
      {/* shortcut: one page of reports (100 at most); a count per desk from the server would lift this. */}
      {reported.meta.total > reported.data.length && (
        <p className="mt-3 text-sm text-ink-2">
          “To verify” counts the oldest {reported.data.length} of {reported.meta.total} new reports.
        </p>
      )}
    </section>
  )
}

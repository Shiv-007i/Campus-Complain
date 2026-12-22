import { clsx } from 'clsx'
import Reveal from '@/components/motion/Reveal.jsx'
import IssueCard from '@/components/issue/IssueCard.jsx'
import IssueRow from '@/components/issue/IssueRow.jsx'

/**
 * A list of issues: a real table from 1024 px up, cards below (README §13.1, §14.5).
 * Same data in both. The table scrolls inside its own frame when space runs out.
 */
export default function IssueList({ issues, caption, linkFor, now, showReporter = false }) {
  const headers = [
    'Code',
    showReporter ? 'Title and reporter' : 'Title',
    'Location',
    'Status',
    'Priority',
    'Deadline',
    'Updated',
  ]
  return (
    <>
      {/* relative: screen-reader-only text in cells is absolutely positioned and would
          otherwise escape this scroll box and widen the whole page. */}
      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        className="relative hidden overflow-x-auto border-y border-rule lg:block"
      >
        <table className="w-full border-collapse">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-rule-strong">
              {headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className={clsx(
                    'label-caps px-2 py-2 text-left first:pl-0 last:pr-0 xl:px-3',
                    header === 'Updated' && 'hidden xl:table-cell',
                  )}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <Reveal as="tbody" className="divide-y divide-rule" stagger={0.035} y={10}>
            {issues.map((issue) => (
              <IssueRow
                key={issue.id}
                issue={issue}
                to={linkFor(issue)}
                now={now}
                showReporter={showReporter}
              />
            ))}
          </Reveal>
        </table>
      </div>

      <Reveal className="grid gap-3 sm:grid-cols-2 lg:hidden" stagger={0.05}>
        {issues.map((issue) => (
          <IssueCard
            key={issue.id}
            issue={issue}
            to={linkFor(issue)}
            now={now}
            showReporter={showReporter}
          />
        ))}
      </Reveal>
    </>
  )
}

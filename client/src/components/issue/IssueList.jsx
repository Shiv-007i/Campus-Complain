import IssueCard from '@/components/issue/IssueCard.jsx'
import IssueRow from '@/components/issue/IssueRow.jsx'

/**
 * A list of issues: a real table from 768 px up, cards below (README §13.1, §14.5).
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
        className="relative hidden overflow-x-auto rounded-md border border-rule bg-surface md:block"
      >
        <table className="w-full min-w-[56rem] border-collapse">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-rule bg-surface-2">
              {headers.map((header) => (
                <th key={header} scope="col" className="label-caps px-3 py-2 text-left">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {issues.map((issue) => (
              <IssueRow
                key={issue.id}
                issue={issue}
                to={linkFor(issue)}
                now={now}
                showReporter={showReporter}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:hidden">
        {issues.map((issue) => (
          <IssueCard
            key={issue.id}
            issue={issue}
            to={linkFor(issue)}
            now={now}
            showReporter={showReporter}
          />
        ))}
      </div>
    </>
  )
}

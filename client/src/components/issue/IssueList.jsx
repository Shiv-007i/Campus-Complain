import { useLocation } from 'react-router'
import { clsx } from 'clsx'
import Reveal from '@/components/motion/Reveal.jsx'
import IssueCard from '@/components/issue/IssueCard.jsx'
import IssueRow from '@/components/issue/IssueRow.jsx'

/**
 * A list of issues: a real table from 1280 px up, cards below (README §13.1, §14.5).
 * Same data in both. The table scrolls inside its own frame when space runs out.
 */
export default function IssueList({ issues, caption, linkFor, now, showReporter = false }) {
  // The issue page links back to this list with its tab, filters and page.
  const { pathname, search } = useLocation()
  const linkState = { back: pathname + search }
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
        className="panel relative hidden overflow-x-auto xl:block"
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
                    'label-caps px-2 py-3 text-left first:pl-5 last:pr-5 xl:px-3',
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
                linkState={linkState}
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

      <Reveal className="grid gap-3 sm:grid-cols-2 xl:hidden" stagger={0.05}>
        {issues.map((issue) => (
          <IssueCard
            linkState={linkState}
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

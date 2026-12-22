import IssuePanelRow from '@/pages/coordinator/dashboard/IssuePanelRow.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'

/** A titled box of issues that need the viewer. `children` sits right of the title. */
export default function IssuePanel({ id, title, issues, action, empty, now, children }) {
  return (
    <section aria-labelledby={id} className="panel min-w-0 p-5 sm:p-6">
      <SectionHead id={id} title={title}>
        {children}
      </SectionHead>
      {issues.length === 0 ? (
        <p className="text-ink-2">{empty}</p>
      ) : (
        <ul className="-mx-3 -mb-2 flex flex-col gap-1">
          {issues.map((issue) => (
            <li key={issue.id}>
              <IssuePanelRow issue={issue} action={action} now={now} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

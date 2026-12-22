import WorkItem from '@/pages/staff/WorkItem.jsx'

/** A titled group of jobs with a count and one line on what the group means. */
export default function WorkSection({ id, title, hint, issues, empty, pathFor, now }) {
  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-baseline gap-3">
        <h2 id={id} className="font-display text-xl font-semibold text-ink">
          {title}
        </h2>
        <span className="font-mono text-sm text-ink-2">{issues.length}</span>
      </div>
      {hint && <p className="-mt-2 mb-3 text-sm text-ink-2">{hint}</p>}
      {issues.length === 0 ? (
        <p className="text-ink-2">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {issues.map((issue) => (
            <WorkItem key={issue.id} issue={issue} to={pathFor(issue.code)} now={now} />
          ))}
        </ul>
      )}
    </section>
  )
}

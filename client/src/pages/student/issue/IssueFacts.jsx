import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import PhotoGallery from '@/components/issue/PhotoGallery.jsx'
import Timestamp from '@/components/issue/Timestamp.jsx'
import { PRIORITY_LABEL, RATING_MAX } from '@/domain/constants.js'

function meTooLabel(count) {
  if (count === 0) return 'No one else has said this affects them yet'
  return `${count} ${count === 1 ? 'student says' : 'students say'} this affects them`
}

/**
 * Left column of the issue detail page: photos, description and details.
 * Another student's issue never shows the reporter (README §3.1 privacy rule).
 */
export default function IssueFacts({ issue, isOwnIssue, now }) {
  const facts = [
    [
      'Location',
      <>
        {issue.location.label}
        {issue.location.detail && (
          <span className="block text-sm text-ink-2">{issue.location.detail}</span>
        )}
      </>,
    ],
    [
      'Category',
      <span className="inline-flex items-center gap-1.5">
        <CategoryIcon categoryId={issue.categoryId} className="size-4 text-ink-2" />
        {issue.categoryName}
      </span>,
    ],
    [
      'Reported by',
      isOwnIssue && issue.reporter ? `${issue.reporter.name} (you)` : 'Reported by a student',
    ],
    [
      'Assigned to',
      issue.assignee ? `${issue.assignee.name} · ${issue.assignee.trade}` : 'Not assigned yet',
    ],
    ['Suggested urgency', PRIORITY_LABEL[issue.urgency]],
    ['Me too', meTooLabel(issue.affectedCount)],
    ['Reported', <Timestamp iso={issue.reportedAt} now={now} />],
    issue.rating && ['Review of the fix', `${issue.rating} of ${RATING_MAX}`],
  ].filter(Boolean)

  return (
    <>
      <section aria-labelledby="photos-heading">
        <h2 id="photos-heading" className="label-caps mb-3">
          Photos ({issue.photos.length})
        </h2>
        <PhotoGallery photos={issue.photos} categoryId={issue.categoryId} />
      </section>

      <section aria-labelledby="description-heading">
        <h2 id="description-heading" className="label-caps">
          Description
        </h2>
        <p className="mt-2 max-w-prose whitespace-pre-line text-ink">{issue.description}</p>
      </section>

      <section aria-labelledby="details-heading">
        <h2 id="details-heading" className="label-caps">
          Details
        </h2>
        <dl className="mt-3 grid gap-x-6 gap-y-4 border-t border-rule pt-4 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-ink-2">{label}</dt>
              <dd className="text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}

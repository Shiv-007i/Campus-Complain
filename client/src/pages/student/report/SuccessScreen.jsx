import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import Card from '@/components/ui/Card.jsx'

/** Shown after a report is accepted: its code and the next step (README §13.1). */
export default function SuccessScreen({ issue }) {
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 py-6">
      <Card>
        <div className="flex items-start gap-3">
          <CheckCircle2
            aria-hidden="true"
            className="mt-0.5 size-6 shrink-0 text-status-resolved"
          />
          <div>
            <p className="label-caps">Complaint submitted</p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-ink">
              <span className="font-mono">{issue.code}</span>
            </h1>
            <p className="mt-2 text-sm text-ink">{issue.title}</p>
            <p className="mt-2 text-sm text-ink-2">
              A coordinator will verify this within 24 h and set the final priority and deadline.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={studentComplaintPath(issue.code)}
            className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
          >
            View complaint
          </Link>
          <Link
            to={ROUTES.STUDENT_COMPLAINTS}
            className="inline-flex min-h-11 items-center rounded-sm border border-rule-strong bg-surface px-4 font-medium text-ink hover:bg-surface-2"
          >
            My complaints
          </Link>
        </div>
      </Card>
    </div>
  )
}

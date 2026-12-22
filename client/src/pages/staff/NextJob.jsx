import { ArrowRight, MapPin } from 'lucide-react'
import DeadlineMeter from '@/components/issue/DeadlineMeter.jsx'
import PriorityMark from '@/components/issue/PriorityMark.jsx'
import ButtonLink from '@/components/ui/ButtonLink.jsx'
import { ISSUE_STATUS as S } from '@/domain/constants.js'

/** The one job to go to now: already started, or else the closest deadline. */
export default function NextJob({ issue, to, now }) {
  const started = issue.status === S.IN_PROGRESS
  return (
    <section
      aria-labelledby="next-job-heading"
      className="panel flex flex-col gap-5 border-accent p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="min-w-0">
        <p className="label-caps">{started ? 'You are working on' : 'Go here next'}</p>
        <h2
          id="next-job-heading"
          className="mt-2 flex items-start gap-2 font-display text-2xl font-semibold text-ink sm:text-3xl"
        >
          <MapPin aria-hidden="true" className="mt-1 size-6 shrink-0 text-accent" />
          {issue.location.label}
        </h2>
        <p className="mt-2 text-lg text-ink">{issue.title}</p>
        {issue.location.detail && <p className="text-ink-2">{issue.location.detail}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
          <DeadlineMeter issue={issue} now={now} />
          {issue.priority && <PriorityMark priority={issue.priority} />}
        </div>
      </div>
      <ButtonLink to={to} Icon={ArrowRight} className="shrink-0 justify-center">
        {started ? 'Finish this job' : 'Open this job'}
      </ButtonLink>
    </section>
  )
}

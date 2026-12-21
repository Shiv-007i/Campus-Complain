import { formatInTimeZone } from 'date-fns-tz'
import InkUnderline from '@/components/motion/InkUnderline.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import { TIMEZONE } from '@/domain/constants.js'

const STEPS = [
  ['Report', 'Pick the exact room, add a photo, and say what is wrong.'],
  ['Verify', 'A coordinator checks it within 24 h and sets the deadline.'],
  ['Resolve', 'Follow every step on a timeline until it is fixed.'],
]

/**
 * Left column of the login page, set like a newspaper front page: dateline,
 * masthead, a pen-underlined promise and how the process works (D-017).
 */
export default function LoginMasthead({ institution }) {
  const dateline = formatInTimeZone(new Date(), TIMEZONE, 'EEEE, d MMMM yyyy')
  return (
    <section className="flex flex-col justify-between border-b border-rule bg-surface-2 px-6 py-10 sm:px-10 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-12 lg:py-14">
      <Reveal stagger={0.09}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-y-2 border-ink py-2 font-mono text-xs tracking-wide text-ink-2 uppercase">
          <span>{institution}</span>
          <span>{dateline}</span>
        </div>
        <h1 className="mt-8 font-display text-5xl font-semibold text-ink sm:text-[4.5rem] sm:leading-none sm:tracking-[-0.035em]">
          CampusFix
        </h1>
        <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-ink sm:text-3xl">
          Report clearly. Resolve <InkUnderline drawOnMount>quickly.</InkUnderline>
        </p>
        <ol className="mt-10 hidden border-t border-rule lg:block">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-5 border-b border-rule py-4">
              <span className="w-11 shrink-0 font-display text-3xl leading-none text-accent tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>
                <span className="block font-medium text-ink">{title}</span>
                <span className="block text-sm text-ink-2">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </Reveal>
      <p className="mt-10 hidden font-mono text-xs tracking-wide text-ink-2 uppercase lg:block">
        Every report: a timeline, a named coordinator, a deadline.
      </p>
    </section>
  )
}

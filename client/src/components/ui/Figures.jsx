import { clsx } from 'clsx'
import CountUp from '@/components/motion/CountUp.jsx'

const TONES = { alert: 'text-danger', action: 'text-accent' }

/**
 * A row of headline numbers under one ink rule, like a newspaper's figures strip.
 * items: [{ label, value, tone?, note?, noteTone?, text? }]. `tone` colours a number
 * only when it is above zero; `text` replaces the counting number ("3.2 d", "—").
 */
export default function Figures({ items }) {
  return (
    <dl
      className={clsx(
        'grid grid-cols-2 gap-x-6 gap-y-6 border-t border-ink pt-4',
        items.length === 4 && 'sm:grid-cols-4',
        items.length === 3 && 'sm:grid-cols-3',
      )}
    >
      {items.map(({ label, value, text, tone, note, noteTone = 'text-ink-2' }) => (
        <div key={label} className="flex flex-col">
          <dt className="text-sm text-ink-2">{label}</dt>
          <dd
            className={clsx(
              'mt-1 font-display text-4xl leading-none font-medium tracking-tight tabular-nums',
              text === undefined && value === 0 ? 'text-ink-3' : (TONES[tone] ?? 'text-ink'),
            )}
          >
            {text ?? <CountUp value={value} />}
          </dd>
          {note && <dd className={clsx('mt-2 text-sm', noteTone)}>{note}</dd>}
        </div>
      ))}
    </dl>
  )
}

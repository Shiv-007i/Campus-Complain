import InkUnderline from '@/components/motion/InkUnderline.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import LoginDateline from '@/pages/auth/LoginDateline.jsx'

/**
 * Left column of a role's login page, set like a newspaper front page: dateline,
 * masthead, a pen-underlined promise and three things this person can do (D-017).
 */
export default function LoginMasthead({ points }) {
  return (
    <section className="flex flex-col justify-between border-b border-rule bg-surface-2 px-6 py-10 sm:px-10 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-12 lg:py-14">
      <Reveal stagger={0.09}>
        <LoginDateline />
        <p className="mt-8 font-display text-5xl font-semibold text-ink">CampusFix</p>
        <p className="mt-4 max-w-md font-display text-xl leading-snug text-ink-2 sm:text-2xl">
          Report clearly. Resolve <InkUnderline active>quickly.</InkUnderline>
        </p>
        <ol className="mt-10 hidden border-t border-rule lg:block">
          {points.map(([title, text], i) => (
            <li key={title} className="flex gap-5 border-b border-rule py-4">
              <span className="w-11 shrink-0 font-display text-2xl leading-none text-accent tabular-nums">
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

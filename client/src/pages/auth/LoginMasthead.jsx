import InkUnderline from '@/components/motion/InkUnderline.jsx'
import RiseText from '@/components/motion/RiseText.jsx'
import Reveal from '@/components/motion/Reveal.jsx'
import LoginDateline from '@/pages/auth/LoginDateline.jsx'

/**
 * Left column of a role's login page, set like a newspaper front page: dateline,
 * masthead, a pen-underlined promise and three things this person can do (D-017).
 */
export default function LoginMasthead({ points }) {
  return (
    <section className="flex flex-col justify-between sunrise px-6 py-10 sm:px-10 [--sunrise-height:0px] lg:col-span-5 lg:px-12 lg:[--sunrise-height:32%] lg:py-14">
      <Reveal stagger={0.09}>
        <LoginDateline />
        <p className="mt-8 font-display text-5xl font-normal">
          <RiseText by="letter">CampusFix</RiseText>
        </p>
        <p className="mt-4 max-w-md font-display text-xl leading-snug text-night-ink-2 sm:text-2xl">
          Report clearly. Resolve <InkUnderline active>quickly.</InkUnderline>
        </p>
        <ol className="mt-10 hidden border-t border-night-rule lg:block">
          {points.map(([title, text], i) => (
            <li key={title} className="flex gap-5 border-b border-night-rule py-4">
              <span className="w-11 shrink-0 font-display text-2xl leading-none text-ember tabular-nums">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span>
                <span className="block font-medium">{title}</span>
                <span className="block text-sm text-night-ink-2">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  )
}

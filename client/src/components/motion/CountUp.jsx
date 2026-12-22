import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { useIsReturning } from '@/hooks/useIsReturning.js'

gsap.registerPlugin(useGSAP)

/**
 * A number that counts up from 0 the first time it appears (D-017).
 * The real value is in the DOM from the start, so screen readers and reduced
 * motion get it straight away; tabular figures stop the width from jumping.
 */
export default function CountUp({ value, className }) {
  const ref = useRef(null)
  const returning = useIsReturning()

  useGSAP(
    () => {
      if (returning) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const counter = { n: 0 }
        gsap.to(counter, {
          n: value,
          duration: 0.7,
          ease: 'power3.out',
          onUpdate: () => {
            if (ref.current) ref.current.textContent = String(Math.round(counter.n))
          },
        })
      })
    },
    { scope: ref },
  )

  return (
    <span
      ref={ref}
      className={className}
      style={{ fontVariantNumeric: 'tabular-nums lining-nums' }}
    >
      {value}
    </span>
  )
}

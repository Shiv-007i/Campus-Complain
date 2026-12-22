import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { useIsReturning } from '@/hooks/useIsReturning.js'

gsap.registerPlugin(useGSAP)

/**
 * Children rise and fade in one after another when this mounts (D-017).
 * Mount it where content appears (after data loads), so it plays once and never
 * on refetch. `items` picks what to stagger; by default its direct children.
 * With reduced motion, or after Back and Forward, nothing moves.
 */
export default function Reveal({
  as: Tag = 'div',
  items = ':scope > *',
  stagger = 0.05,
  y = 12,
  className,
  children,
}) {
  const ref = useRef(null)
  const returning = useIsReturning()

  useGSAP(
    () => {
      if (returning) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const targets = ref.current.querySelectorAll(items)
        gsap.from(targets, {
          autoAlpha: 0,
          y,
          duration: 0.5,
          ease: 'power3.out',
          // Long lists finish in under a second however many rows there are.
          stagger: { each: stagger, amount: Math.min(targets.length * stagger, 0.3) },
          clearProps: 'opacity,visibility,transform',
        })
      })
    },
    { scope: ref },
  )

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}

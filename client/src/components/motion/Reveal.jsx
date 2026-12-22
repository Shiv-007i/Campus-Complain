import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'
import { useIsReturning } from '@/hooks/useIsReturning.js'

gsap.registerPlugin(useGSAP)

/**
 * Children unroll and rise one after another when this mounts (D-017, D-033).
 * Mount it where content appears (after data loads), so it plays once and never
 * on refetch. `items` picks what to stagger; by default its direct children.
 * With reduced motion, or after Back and Forward, nothing moves.
 */
export default function Reveal({
  as: Tag = 'div',
  items = ':scope > *',
  stagger = 0.07,
  y = 20,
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
        // Boxes unroll downwards; table rows cannot be clipped, so they only rise. The edge lies
        // outside the box, or its shadow would be cut off until the end.
        const unrolls = Tag !== 'tbody'
        gsap.fromTo(
          targets,
          { autoAlpha: 0, y, ...(unrolls && { clipPath: 'inset(-24px -24px 100% -24px)' }) },
          {
            autoAlpha: 1,
            y: 0,
            ...(unrolls && { clipPath: 'inset(-24px -24px -24px -24px)' }),
            duration: 0.8,
            ease: 'expo.out',
            // Long lists finish in about a second however many rows there are.
            stagger: { each: stagger, amount: Math.min(targets.length * stagger, 0.35) },
            clearProps: 'opacity,visibility,transform,clipPath',
          },
        )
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

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

/**
 * Children rise and fade in one after another when this mounts (D-017).
 * Mount it where content appears (after data loads), so it plays once and never
 * on refetch. `items` picks what to stagger; by default its direct children.
 * With reduced motion nothing moves.
 */
export default function Reveal({
  as: Tag = 'div',
  items = ':scope > *',
  stagger = 0.04,
  y = 6,
  className,
  children,
}) {
  const ref = useRef(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const targets = ref.current.querySelectorAll(items)
        gsap.from(targets, {
          autoAlpha: 0,
          y,
          duration: 0.45,
          ease: 'power2.out',
          // Long lists finish in under a second however many rows there are.
          stagger: { each: stagger, amount: Math.min(targets.length * stagger, 0.35) },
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

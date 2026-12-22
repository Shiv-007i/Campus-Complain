import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

const CLICKABLE = 'a, button, select, summary, label, [role="tab"], input[type="checkbox"]'
const TYPING = 'input, textarea'

/**
 * A small circle that trails the mouse and swells over anything clickable (D-026).
 * The normal cursor stays. Only for a real mouse, and never with reduced motion.
 */
export default function CursorCircle() {
  const ref = useRef(null)

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const circle = ref.current
      const moveX = gsap.quickTo(circle, 'x', { duration: 0.35, ease: 'power3.out' })
      const moveY = gsap.quickTo(circle, 'y', { duration: 0.35, ease: 'power3.out' })
      let dialog = null
      let shown = false
      let x = 0
      let y = 0
      let recheck = null

      const stateFor = (target) => {
        if (target.closest(CLICKABLE)) return target.closest(':disabled') ? 'idle' : 'link'
        return target.closest(TYPING) ? 'hidden' : 'idle'
      }
      const onMove = (event) => {
        if (event.pointerType !== 'mouse') return
        // An open dialog sits in the browser's top layer; showing the circle again puts it above.
        const openDialog = document.querySelector('dialog[open]')
        if (!shown || openDialog !== dialog) {
          if (circle.matches(':popover-open')) circle.hidePopover()
          circle.showPopover()
          dialog = openDialog
        }
        if (!shown) gsap.set(circle, { x: event.clientX, y: event.clientY })
        shown = true
        x = event.clientX
        y = event.clientY
        moveX(event.clientX)
        moveY(event.clientY)
        if (!event.buttons) circle.dataset.state = stateFor(event.target)
      }
      const onDown = () => (circle.dataset.state = 'press')
      // The page can change or scroll under a mouse that stays still.
      const lookAgain = (delay) => {
        clearTimeout(recheck)
        recheck = setTimeout(() => {
          const target = document.elementFromPoint(x, y)
          if (shown && target) circle.dataset.state = stateFor(target)
        }, delay)
      }
      const onUp = (event) => {
        circle.dataset.state = stateFor(event.target)
        lookAgain(400)
      }
      const onScroll = () => lookAgain(80)
      const onLeave = () => {
        circle.dataset.state = 'hidden'
        shown = false
      }

      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('scroll', onScroll, { passive: true, capture: true })
      document.documentElement.addEventListener('mouseleave', onLeave)
      return () => {
        clearTimeout(recheck)
        window.removeEventListener('scroll', onScroll, { capture: true })
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerdown', onDown)
        window.removeEventListener('pointerup', onUp)
        document.documentElement.removeEventListener('mouseleave', onLeave)
      }
    })
  })

  return <div ref={ref} popover="manual" aria-hidden="true" className="cursor-circle" />
}

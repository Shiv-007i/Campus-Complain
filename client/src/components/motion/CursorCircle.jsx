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
        moveX(event.clientX)
        moveY(event.clientY)
        if (!event.buttons) circle.dataset.state = stateFor(event.target)
      }
      const onDown = () => (circle.dataset.state = 'press')
      const onUp = (event) => (circle.dataset.state = stateFor(event.target))
      const onLeave = () => {
        circle.dataset.state = 'hidden'
        shown = false
      }

      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('pointerdown', onDown)
      window.addEventListener('pointerup', onUp)
      document.documentElement.addEventListener('mouseleave', onLeave)
      return () => {
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerdown', onDown)
        window.removeEventListener('pointerup', onUp)
        document.documentElement.removeEventListener('mouseleave', onLeave)
      }
    })
  })

  return <div ref={ref} popover="manual" aria-hidden="true" className="cursor-circle" />
}

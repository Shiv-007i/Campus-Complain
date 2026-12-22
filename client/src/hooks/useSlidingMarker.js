import { useLayoutEffect, useRef } from 'react'

/**
 * Places a `.slide-marker` behind the selected child (motion.css). Put the returned
 * ref on the row and `data-selected="true"` on the chosen child; pass the chosen value.
 */
export function useSlidingMarker(selected) {
  const rowRef = useRef(null)
  useLayoutEffect(() => {
    const row = rowRef.current
    const place = () => {
      const item = row.querySelector('[data-selected="true"]')
      row.style.setProperty('--marker-x', `${item?.offsetLeft ?? 0}px`)
      row.style.setProperty('--marker-width', `${item?.offsetWidth ?? 0}px`)
    }
    place()
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(place)
    observer.observe(row)
    return () => observer.disconnect()
  }, [selected])
  return rowRef
}

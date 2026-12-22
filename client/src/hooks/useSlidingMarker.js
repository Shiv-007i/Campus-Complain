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
      // It glides only from one place to another, never out of nothing when a page or dialog opens.
      if (!item?.offsetWidth) delete row.dataset.placed
      else if (!row.dataset.placed) requestAnimationFrame(() => (row.dataset.placed = 'true'))
      return item
    }
    // On a phone the row can be wider than the screen: bring the chosen tab into view.
    const chosen = place()
    if (chosen) row.scrollLeft = chosen.offsetLeft - 16
    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(place)
    observer.observe(row)
    return () => observer.disconnect()
  }, [selected])
  return rowRef
}

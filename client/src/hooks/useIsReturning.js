import { useState } from 'react'
import { useNavigationType } from 'react-router'

// The very first page also counts as POP, so remember whether Back or Forward was ever used.
let usedHistory = false
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    usedHistory = true
  })
}

/**
 * True when this component appeared because of Back or Forward. The reader has seen the page
 * already, so it must be there at once: an entrance would make it vanish first (D-030).
 * Fixed at mount, so a later click on the same page does not start the entrance after all.
 */
export function useIsReturning() {
  const isPop = useNavigationType() === 'POP'
  const [returning] = useState(isPop && usedHistory)
  return returning
}

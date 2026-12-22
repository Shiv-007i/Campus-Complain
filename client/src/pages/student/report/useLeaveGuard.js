import { useEffect } from 'react'
import { useBlocker } from 'react-router'

/** Navigation state for a step that replaces the form on purpose, such as "Me too". */
export const SKIP_LEAVE_GUARD = { skipLeaveGuard: true }

/**
 * Confirms before leaving a form with unsaved changes (README §13.1).
 * In-app navigation is held by React Router's blocker (the page shows a dialog);
 * closing or reloading the tab gets the browser's own prompt.
 */
export function useLeaveGuard(shouldBlock) {
  const blocker = useBlocker(
    ({ nextLocation }) => shouldBlock && !nextLocation.state?.skipLeaveGuard,
  )

  useEffect(() => {
    if (!shouldBlock) return undefined
    const onBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [shouldBlock])

  return blocker
}

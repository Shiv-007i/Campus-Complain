import { useEffect } from 'react'
import { useBlocker } from 'react-router'

/**
 * Confirms before leaving a form with unsaved changes (README §13.1).
 * In-app navigation is held by React Router's blocker (the page shows a dialog);
 * closing or reloading the tab gets the browser's own prompt.
 */
export function useLeaveGuard(shouldBlock) {
  const blocker = useBlocker(shouldBlock)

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

import { createContext, useContext } from 'react'

/** Holds `showToast(message, { tone })`; provided by ToastProvider (app/providers.jsx). */
export const ToastContext = createContext(null)

/**
 * Show a short confirmation, e.g. `showToast('Comment posted.')` or
 * `showToast('Could not save. Try again.', { tone: 'error' })` (README §14.6).
 */
export function useToast() {
  const showToast = useContext(ToastContext)
  if (!showToast) throw new Error('useToast must be used inside ToastProvider')
  return showToast
}

import { useCallback, useRef, useState } from 'react'
import Toast from '@/components/ui/Toast.jsx'
import { ToastContext } from '@/components/ui/toastContext.js'

// Newest toasts are kept; older ones drop off so the corner never fills up.
const MAX_VISIBLE = 3

/**
 * Keeps the list of toasts and renders them in one live region (role="status",
 * README §14.8). Placed in app/providers.jsx so every page can call useToast().
 */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((message, { tone = 'success' } = {}) => {
    nextId.current += 1
    const toast = { id: nextId.current, message, tone }
    setToasts((current) => [...current, toast].slice(-MAX_VISIBLE))
  }, [])

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {/* Above the mobile bottom bar on phones (§14.5). */}
      <div
        role="status"
        className="fixed right-4 bottom-20 z-50 flex w-[min(92vw,24rem)] flex-col gap-2 sm:bottom-6"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

import { useIsReturning } from '@/hooks/useIsReturning.js'

/** A newly opened page fades in; give it a new key per address (D-026). */
export default function PageFade({ children }) {
  return <div className={useIsReturning() ? undefined : 'animate-page'}>{children}</div>
}

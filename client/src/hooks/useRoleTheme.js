import { useLayoutEffect } from 'react'

/** Gives the whole page a role's accent colour (theme.css, D-026) while the caller is shown. */
export function useRoleTheme(role) {
  useLayoutEffect(() => {
    if (!role) return undefined
    document.documentElement.dataset.role = role
    return () => {
      delete document.documentElement.dataset.role
    }
  }, [role])
}

import { useSearchParams } from 'react-router'

/**
 * List filters kept in the URL query string (README §13: shareable links, Back works).
 *
 * `update(patch)` sets or clears keys and returns to page 1 unless the patch sets a page.
 * Typing in the search box replaces the current history entry instead of adding one
 * per keystroke, so Back leaves the page rather than deleting one letter at a time.
 */
export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  const update = (patch) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(patch).forEach(([key, value]) => {
      if (value) next.set(key, String(value))
      else next.delete(key)
    })
    if (!('page' in patch)) next.delete('page')
    const onlySearch = Object.keys(patch).length === 1 && 'q' in patch
    setSearchParams(next, { replace: onlySearch })
  }

  const page = Math.max(1, Math.trunc(Number(searchParams.get('page'))) || 1)
  return { params: searchParams, page, update }
}

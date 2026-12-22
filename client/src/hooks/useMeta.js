import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import { getCategories } from '@/services/api/categories.js'
import { getLocations } from '@/services/api/locations.js'
import { getStaff } from '@/services/api/users.js'

// The admin changes these now and then, so an open page looks again after a while.
const SETUP_STALE_MS = 30_000

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategories,
    staleTime: SETUP_STALE_MS,
  })
}

export function useLocations() {
  return useQuery({
    queryKey: queryKeys.locations,
    queryFn: getLocations,
    staleTime: SETUP_STALE_MS,
  })
}

export function useStaff(enabled = true) {
  return useQuery({
    queryKey: queryKeys.staff,
    queryFn: getStaff,
    enabled,
  })
}

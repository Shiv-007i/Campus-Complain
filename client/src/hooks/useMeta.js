import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import { getCategories } from '@/services/api/categories.js'
import { getLocations } from '@/services/api/locations.js'
import { getStaff } from '@/services/api/users.js'

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategories,
    staleTime: Infinity,
  })
}

export function useLocations() {
  return useQuery({
    queryKey: queryKeys.locations,
    queryFn: getLocations,
    staleTime: Infinity,
  })
}

export function useStaff(enabled = true) {
  return useQuery({
    queryKey: queryKeys.staff,
    queryFn: getStaff,
    enabled,
  })
}

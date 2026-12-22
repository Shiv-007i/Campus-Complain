import { useQuery } from '@tanstack/react-query'
import { OPEN_PAGE_REFRESH_MS } from '@/hooks/refresh.js'
import { queryKeys } from '@/hooks/queryKeys.js'
import { getCoordinatorDashboard, getStudentDashboard } from '@/services/api/dashboard.js'

export function useStudentDashboard(options = {}) {
  return useQuery({
    queryKey: queryKeys.studentDashboard,
    queryFn: getStudentDashboard,
    refetchInterval: OPEN_PAGE_REFRESH_MS,
    ...options,
  })
}

export function useCoordinatorDashboard(options = {}) {
  return useQuery({
    queryKey: queryKeys.coordinatorDashboard,
    queryFn: getCoordinatorDashboard,
    refetchInterval: OPEN_PAGE_REFRESH_MS,
    ...options,
  })
}

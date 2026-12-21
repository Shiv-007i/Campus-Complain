import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import { getCoordinatorDashboard, getStudentDashboard } from '@/services/api/dashboard.js'

export function useStudentDashboard(options = {}) {
  return useQuery({
    queryKey: queryKeys.studentDashboard,
    queryFn: getStudentDashboard,
    ...options,
  })
}

export function useCoordinatorDashboard(options = {}) {
  return useQuery({
    queryKey: queryKeys.coordinatorDashboard,
    queryFn: getCoordinatorDashboard,
    ...options,
  })
}

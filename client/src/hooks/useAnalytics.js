import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import { getAnalytics } from '@/services/api/analytics.js'

export function useAnalytics(days) {
  return useQuery({
    queryKey: queryKeys.analytics(days),
    queryFn: () => getAnalytics(days),
    placeholderData: keepPreviousData,
  })
}

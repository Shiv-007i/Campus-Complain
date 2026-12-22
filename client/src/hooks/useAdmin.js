import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/hooks/queryKeys.js'
import {
  createCategory,
  listAdminCategories,
  listUsers,
  removePlace,
  resetUserPassword,
  savePlace,
  saveUser,
  updateCategory,
} from '@/services/api/admin.js'

export function useUsers(params) {
  return useQuery({
    queryKey: queryKeys.users(params),
    queryFn: () => listUsers(params),
    placeholderData: keepPreviousData,
  })
}

export function useAdminCategories() {
  return useQuery({ queryKey: queryKeys.adminCategories, queryFn: listAdminCategories })
}

/** A change here can show up on any page (names, coordinators, rooms), so refresh everything. */
function useAdminMutation(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries() })
}

export const useSaveUser = () => useAdminMutation(saveUser)
export const useResetUserPassword = () => useAdminMutation(resetUserPassword)
export const useCreateCategory = () => useAdminMutation(createCategory)
export const useUpdateCategory = () => useAdminMutation(updateCategory)
export const useSavePlace = () => useAdminMutation(savePlace)
export const useRemovePlace = () => useAdminMutation(removePlace)

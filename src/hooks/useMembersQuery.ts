import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchClubMembers } from '../api/club.ts'
import type { MembersQueryParams } from '../api/types.ts'

export const membersQueryKey = (params: MembersQueryParams) =>
  ['club', 'members', params] ;

/**
 * Server-driven members list.
 * React Query aborts the previous in-flight request (via AbortSignal) whenever
 * the query key changes, so a slow stale response cannot overwrite newer results.
 */
export function useMembersQuery(params: MembersQueryParams) {
  return useQuery({
    queryKey: membersQueryKey(params),
    queryFn: ({ signal }) => fetchClubMembers(params, signal),
    placeholderData: keepPreviousData,
  })
}

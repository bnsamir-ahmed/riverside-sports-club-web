import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { fetchMemberSessions } from '../api/club.ts'
import type { SessionsQueryParams } from '../api/types.ts'

export const memberSessionsQueryKey = (
  memberId: number,
  params: SessionsQueryParams,
) => ['club', 'member', memberId, 'sessions', params] ;

export function useMemberSessions(
  memberId: number,
  params: SessionsQueryParams,
) {
  return useQuery({
    queryKey: memberSessionsQueryKey(memberId, params),
    queryFn: ({ signal }) => fetchMemberSessions(memberId, params, signal),
    enabled: Number.isFinite(memberId) && memberId > 0,
    placeholderData: keepPreviousData,
  })
}

import { useQuery } from '@tanstack/react-query'
import { fetchMemberDetail } from '../api/club.ts'

export const memberDetailQueryKey = (memberId: number) =>
  ['club', 'member', memberId] ;

export function useMemberDetail(memberId: number) {
  return useQuery({
    queryKey: memberDetailQueryKey(memberId),
    queryFn: ({ signal }) => fetchMemberDetail(memberId, signal),
    enabled: Number.isFinite(memberId) && memberId > 0,
  })
}

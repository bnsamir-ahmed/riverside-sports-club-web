import { apiClient } from './axios.ts'
import { withSignal } from './interceptors.ts'
import type {
  ClubSummary,
  MembersQueryParams,
  PaginatedResponse,
  MemberListItem,
  MemberDetailResponse,
  MemberSession,
  SessionsQueryParams,
} from './types.ts'

export async function fetchClubSummary(
  signal?: AbortSignal,
): Promise<ClubSummary> {
  const { data } = await apiClient.get<ClubSummary>(
    '/api/club/summary',
    withSignal(signal),
  )
  return data
}

// Members API

function toMembersSearchParams(params: MembersQueryParams): Record<string, string> {
  const query: Record<string, string> = {}

  if (params.page != null) query.page = String(params.page)
  if (params.per_page != null) query.per_page = String(params.per_page)
  if (params.search?.trim()) query.search = params.search.trim()
  if (params.tier) query.tier = params.tier
  if (params.status) query.status = params.status
  if (params.sort) query.sort = params.sort
  if (params.dir) query.dir = params.dir

  return query
}


export async function fetchClubMembers(
  params: MembersQueryParams,
  signal?: AbortSignal,
): Promise<PaginatedResponse<MemberListItem>> {
  const { data } = await apiClient.get<PaginatedResponse<MemberListItem>>(
    '/api/club/members',
    withSignal(signal, { params: toMembersSearchParams(params) }),
  )
  return data
}


// Member Detail API
export async function fetchMemberDetail(
  memberId: number,
  signal?: AbortSignal,
): Promise<MemberDetailResponse> {
  const { data } = await apiClient.get<MemberDetailResponse>(
    `/api/club/members/${memberId}`,
    withSignal(signal),
  )
  return data
}



// Member Sessions API
export async function fetchMemberSessions(
  memberId: number,
  params: SessionsQueryParams = {},
  signal?: AbortSignal,
): Promise<PaginatedResponse<MemberSession>> {
  const query: Record<string, string> = {}
  if (params.page != null) query.page = String(params.page)
  if (params.per_page != null) query.per_page = String(params.per_page)

  const { data } = await apiClient.get<PaginatedResponse<MemberSession>>(
    `/api/club/members/${memberId}/sessions`,
    withSignal(signal, { params: query }),
  )
  return data
}

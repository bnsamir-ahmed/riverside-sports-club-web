/** Bilingual string shape used by the API for names (and class names). */
export type LocalizedName = {
  ar: string
  en: string
}

export type MemberTier = 'basic' | 'standard' | 'premium'
export type MemberStatus = 'active' | 'paused' | 'expired'
export type MemberSort = 'name' | 'sessionsThisMonth' | 'totalSessions' | 'joinedAt'
export type SortDir = 'asc' | 'desc'

export type ApiError = {
  message: string
  code?: string
  errors?: Record<string, string[]>
}

export type LoginRequest = {
  email: string
  password: string
}

export type AuthUser = {
  id: number
  name: LocalizedName
  email: string
  role: string
}

export type LoginResponse = {
  token: string
  user: AuthUser
}

export type PaginationMeta = {
  page: number
  per_page: number
  total: number
  last_page: number
}

export type PaginatedResponse<T> = {
  data: T[]
  meta: PaginationMeta
}

/** Overview metrics from GET /api/club/summary (web task figures). */
export type ClubSummary = {
  totalMembers: number
  activeMembers: number
  sessionsThisMonth: number
  averageSessionsPerMember: number
  changeVsLastMonth: number
}

/** List row from GET /api/club/members (non-confidential fields only). */
export type MemberListItem = {
  id: number
  memberNumber: string
  name: LocalizedName
  tier: MemberTier
  status: MemberStatus
  sessionsThisMonth: number
  monthlyGoal: number
  totalSessions: number
}

export type EmergencyContact = {
  name: string
  phone: string
}

/** Full record from GET /api/club/members/:id, including confidential fields. */
export type MemberDetail = {
  id: number
  memberNumber: string
  name: LocalizedName
  email: string
  tier: MemberTier
  status: MemberStatus
  joinedAt: string
  sessionsThisMonth: number
  monthlyGoal: number
  totalSessions: number
  phone: string
  emergencyContact: EmergencyContact
  medicalNotes: string
}

export type MemberDetailResponse = {
  data: MemberDetail
}

export type SessionStatus = 'upcoming' | 'attended'

export type MemberSession = {
  id: string
  date: string
  className: LocalizedName
  durationMinutes: number
  coach: string
  status: SessionStatus
}

/** Query params for GET /api/club/members. */
export type MembersQueryParams = {
  page?: number
  per_page?: number
  search?: string
  tier?: MemberTier
  status?: MemberStatus
  sort?: MemberSort
  dir?: SortDir
}

/** Query params for GET /api/club/members/:id/sessions. */
export type SessionsQueryParams = {
  page?: number
  per_page?: number
}

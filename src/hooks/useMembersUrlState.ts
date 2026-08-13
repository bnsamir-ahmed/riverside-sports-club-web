import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type {
  MemberSort,
  MemberStatus,
  MemberTier,
  MembersQueryParams,
  SortDir,
} from '../api/types.ts'

const DEFAULT_PAGE = 1
const DEFAULT_PER_PAGE = 25

const TIERS: MemberTier[] = ['basic', 'standard', 'premium']
const STATUSES: MemberStatus[] = ['active', 'paused', 'expired']
const SORTS: MemberSort[] = [
  'name',
  'sessionsThisMonth',
  'totalSessions',
  'joinedAt',
]
const DIRS: SortDir[] = ['asc', 'desc']

function parsePositiveInt(value: string | null, fallback: number): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback
}

function parseTier(value: string | null): MemberTier | undefined {
  return TIERS.find((tier) => tier === value)
}

function parseStatus(value: string | null): MemberStatus | undefined {
  return STATUSES.find((status) => status === value)
}

function parseSort(value: string | null): MemberSort | undefined {
  return SORTS.find((sort) => sort === value)
}

function parseDir(value: string | null): SortDir | undefined {
  return DIRS.find((dir) => dir === value)
}

export type MembersUrlState = {
  page: number
  per_page: number
  search: string
  tier?: MemberTier
  status?: MemberStatus
  sort?: MemberSort
  dir?: SortDir
}

export function useMembersUrlState() {
  const [searchParams, setSearchParams] = useSearchParams()

  const state: MembersUrlState = useMemo(() => {
    const page = parsePositiveInt(searchParams.get('page'), DEFAULT_PAGE)
    const perPageRaw = parsePositiveInt(
      searchParams.get('per_page'),
      DEFAULT_PER_PAGE,
    )
    const per_page = Math.min(100, perPageRaw)
    const search = searchParams.get('search')?.trim() ?? ''
    const tier = parseTier(searchParams.get('tier'))
    const status = parseStatus(searchParams.get('status'))
    const sort = parseSort(searchParams.get('sort'))
    const dir = parseDir(searchParams.get('dir'))

    return { page, per_page, search, tier, status, sort, dir }
  }, [searchParams])

  const queryParams: MembersQueryParams = useMemo(
    () => ({
      page: state.page,
      per_page: state.per_page,
      ...(state.search ? { search: state.search } : {}),
      ...(state.tier ? { tier: state.tier } : {}),
      ...(state.status ? { status: state.status } : {}),
      ...(state.sort ? { sort: state.sort } : {}),
      ...(state.dir ? { dir: state.dir } : {}),
    }),
    [state],
  )

  const patchUrl = useCallback(
    (patch: Partial<MembersUrlState>, resetPage = false) => {
      setSearchParams(
        (current) => {
          const currentState: MembersUrlState = {
            page: parsePositiveInt(current.get('page'), DEFAULT_PAGE),
            per_page: Math.min(
              100,
              parsePositiveInt(current.get('per_page'), DEFAULT_PER_PAGE),
            ),
            search: current.get('search')?.trim() ?? '',
            tier: parseTier(current.get('tier')),
            status: parseStatus(current.get('status')),
            sort: parseSort(current.get('sort')),
            dir: parseDir(current.get('dir')),
          }

          const merged: MembersUrlState = {
            ...currentState,
            ...patch,
            page: resetPage ? DEFAULT_PAGE : (patch.page ?? currentState.page),
          }

          const next = new URLSearchParams()

          const write = (key: string, value: string | number | undefined) => {
            if (value === undefined || value === '') return
            next.set(key, String(value))
          }

          write(
            'page',
            merged.page === DEFAULT_PAGE ? undefined : merged.page,
          )
          write(
            'per_page',
            merged.per_page === DEFAULT_PER_PAGE ? undefined : merged.per_page,
          )
          write('search', merged.search.trim() || undefined)
          write('tier', merged.tier)
          write('status', merged.status)
          write('sort', merged.sort)
          write('dir', merged.sort ? merged.dir ?? 'asc' : undefined)

          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return { state, queryParams, patchUrl }
}

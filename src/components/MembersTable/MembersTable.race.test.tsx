import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useSearchParams } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { MemberListItem, PaginatedResponse } from '../../api/types.ts'
import { useMembersQuery } from '../../hooks/useMembersQuery.ts'
import { useMembersUrlState } from '../../hooks/useMembersUrlState.ts'

const { fetchClubMembersMock } = vi.hoisted(() => ({
  fetchClubMembersMock: vi.fn(),
}))

vi.mock('../../api/club.ts', () => ({
  fetchClubMembers: fetchClubMembersMock,
  fetchClubSummary: vi.fn(),
}))

function member(id: number, nameEn: string): MemberListItem {
  return {
    id,
    memberNumber: `RSC-${String(id).padStart(5, '0')}`,
    name: { ar: nameEn, en: nameEn },
    tier: 'standard',
    status: 'active',
    sessionsThisMonth: 4,
    monthlyGoal: 12,
    totalSessions: 40,
  }
}

function pageOf(rows: MemberListItem[]): PaginatedResponse<MemberListItem> {
  return {
    data: rows,
    meta: { page: 1, per_page: 25, total: rows.length, last_page: 1 },
  }
}

function MembersProbe() {
  const { queryParams } = useMembersUrlState()
  const { data } = useMembersQuery(queryParams)
  const names = data?.data.map((row) => row.name.en).join('|') ?? ''

  return <div data-testid="member-names">{names}</div>
}

function SearchDriver() {
  const [, setParams] = useSearchParams()
  return (
    <div>
      <button type="button" onClick={() => setParams({ search: 'a' })}>
        drive-search-a
      </button>
      <button type="button" onClick={() => setParams({ search: 'ab' })}>
        drive-search-ab
      </button>
    </div>
  )
}

function renderProbe() {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  })

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/']}>
        <SearchDriver />
        <MembersProbe />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('members search race', () => {
  beforeEach(() => {
    fetchClubMembersMock.mockReset()
  })

  it('keeps the latest search results when an older request resolves later', async () => {
    const user = userEvent.setup()

    type Deferred = {
      resolve: (value: PaginatedResponse<MemberListItem>) => void
      reject: (reason?: unknown) => void
      signal?: AbortSignal
    }

    const deferredBySearch = new Map<string, Deferred>()

    fetchClubMembersMock.mockImplementation(
      (params: { search?: string }, signal?: AbortSignal) => {
        const key = params.search ?? ''

        return new Promise<PaginatedResponse<MemberListItem>>(
          (resolve, reject) => {
            const onAbort = () => {
              reject(
                Object.assign(new Error('Request aborted'), {
                  code: 'ERR_CANCELED',
                  name: 'CanceledError',
                }),
              )
            }

            signal?.addEventListener('abort', onAbort, { once: true })
            deferredBySearch.set(key, { resolve, reject, signal })
          },
        )
      },
    )

    renderProbe()

    await waitFor(() => {
      expect(deferredBySearch.has('')).toBe(true)
    })

    // TanStack Query must pass AbortSignal through to the fetch layer.
    expect(fetchClubMembersMock.mock.calls[0]?.[1]).toBeInstanceOf(AbortSignal)

    deferredBySearch.get('')!.resolve(pageOf([member(1, 'Initial Member')]))
    await waitFor(() => {
      expect(screen.getByTestId('member-names')).toHaveTextContent(
        'Initial Member',
      )
    })

    await user.click(screen.getByRole('button', { name: 'drive-search-a' }))
    await waitFor(() => {
      expect(deferredBySearch.has('a')).toBe(true)
    })

    await user.click(screen.getByRole('button', { name: 'drive-search-ab' }))
    await waitFor(() => {
      expect(deferredBySearch.has('ab')).toBe(true)
    })

    const first = deferredBySearch.get('a')!
    const second = deferredBySearch.get('ab')!

    // Prove the previous in-flight request was aborted when the key changed.
    expect(first.signal?.aborted).toBe(true)

    // Latest request resolves and becomes the visible result.
    second.resolve(pageOf([member(2, 'Latest Result')]))
    await waitFor(() => {
      expect(screen.getByTestId('member-names')).toHaveTextContent(
        'Latest Result',
      )
    })

    // Even if a stale resolver tries to settle, UI must stay on the latest.
    first.resolve(pageOf([member(3, 'Stale Result')]))

    await waitFor(() => {
      expect(screen.getByTestId('member-names')).toHaveTextContent(
        'Latest Result',
      )
      expect(screen.getByTestId('member-names')).not.toHaveTextContent(
        'Stale Result',
      )
    })
  })
})

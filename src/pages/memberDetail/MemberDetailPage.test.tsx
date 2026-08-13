import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axios from 'axios'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  MemberDetail,
  MemberSession,
  PaginatedResponse,
} from '../../api/types.ts'
import { LocaleProvider } from '../../i18n/LocaleProvider.tsx'
import { useMemberSessions } from '../../hooks/useMemberSessions.ts'
import MemberDetailPage, {
  monthlyProgressPercent,
} from './MemberDetailPage.tsx'

const { fetchMemberDetailMock, fetchMemberSessionsMock } = vi.hoisted(() => ({
  fetchMemberDetailMock: vi.fn(),
  fetchMemberSessionsMock: vi.fn(),
}))

vi.mock('../../api/club.ts', () => ({
  fetchMemberDetail: fetchMemberDetailMock,
  fetchMemberSessions: fetchMemberSessionsMock,
  fetchClubMembers: vi.fn(),
  fetchClubSummary: vi.fn(),
}))

function detailFixture(overrides: Partial<MemberDetail> = {}): MemberDetail {
  return {
    id: 7,
    memberNumber: 'RSC-00007',
    name: { ar: 'نورة العتيبي', en: 'Noura Alotaibi' },
    email: 'noura@example.com',
    tier: 'premium',
    status: 'active',
    joinedAt: '2024-03-12',
    sessionsThisMonth: 8,
    monthlyGoal: 12,
    totalSessions: 120,
    phone: '+966500000007',
    emergencyContact: { name: 'Omar Alotaibi', phone: '+966500000008' },
    medicalNotes: 'Asthma; keeps an inhaler in locker 42.',
    ...overrides,
  }
}

function sessionsPage(
  page: number,
  rows: MemberSession[],
): PaginatedResponse<MemberSession> {
  return {
    data: rows,
    meta: { page, per_page: 10, total: 25, last_page: 3 },
  }
}

function notFoundError() {
  const err = new axios.AxiosError('Not found')
  err.response = {
    status: 404,
    data: { message: 'Member not found.', code: 'NOT_FOUND' },
    statusText: 'Not Found',
    headers: {},
    config: { headers: new axios.AxiosHeaders() },
  }
  return err
}

function renderDetail(path = '/members/7') {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={client}>
      <LocaleProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/members/:id" element={<MemberDetailPage />} />
            <Route path="/" element={<div>Members list</div>} />
          </Routes>
        </MemoryRouter>
      </LocaleProvider>
    </QueryClientProvider>,
  )
}

describe('monthlyProgressPercent', () => {
  it('computes progress safely', () => {
    expect(monthlyProgressPercent(6, 12)).toBe(50)
    expect(monthlyProgressPercent(20, 12)).toBe(100)
    expect(monthlyProgressPercent(4, 0)).toBe(0)
  })
})

describe('MemberDetailPage', () => {
  beforeEach(() => {
    fetchMemberDetailMock.mockReset()
    fetchMemberSessionsMock.mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders member information and monthly progress', async () => {
    fetchMemberDetailMock.mockResolvedValue({ data: detailFixture() })
    fetchMemberSessionsMock.mockResolvedValue(
      sessionsPage(1, [
        {
          id: '7-0',
          date: '2026-08-10',
          className: { ar: 'يوغا', en: 'Yoga' },
          durationMinutes: 60,
          coach: 'Sara',
          status: 'attended',
        },
      ]),
    )

    renderDetail()

    expect(await screen.findByText('Noura Alotaibi')).toBeInTheDocument()
    expect(screen.getByText('RSC-00007')).toBeInTheDocument()
    expect(screen.getByText('8 of 12 · monthly goal')).toBeInTheDocument()
    expect(screen.getByText('Yoga')).toBeInTheDocument()
  })

  it('keeps confidential information collapsed until expanded', async () => {
    const user = userEvent.setup()
    fetchMemberDetailMock.mockResolvedValue({ data: detailFixture() })
    fetchMemberSessionsMock.mockResolvedValue(sessionsPage(1, []))

    renderDetail()
    expect(await screen.findByText('Noura Alotaibi')).toBeInTheDocument()

    expect(screen.queryByText('+966500000007')).not.toBeInTheDocument()
    expect(
      screen.queryByText('Asthma; keeps an inhaler in locker 42.'),
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: /confidential information/i }),
    )

    expect(await screen.findByText('+966500000007')).toBeInTheDocument()
    expect(screen.getByText('Omar Alotaibi')).toBeInTheDocument()
    expect(screen.getByText('+966500000008')).toBeInTheDocument()
    expect(
      screen.getByText('Asthma; keeps an inhaler in locker 42.'),
    ).toBeInTheDocument()
  })

  it('shows not-found state for 404 member responses', async () => {
    fetchMemberDetailMock.mockRejectedValue(notFoundError())
    fetchMemberSessionsMock.mockResolvedValue(sessionsPage(1, []))

    renderDetail('/members/99999')

    expect(await screen.findByText('Member not found')).toBeInTheDocument()
    expect(
      screen.getAllByRole('button', { name: /back to members/i }).length,
    ).toBeGreaterThan(0)
    expect(screen.queryAllByText('Monthly progress')).toHaveLength(0)
  })

  it('requests the selected sessions page', async () => {
    const user = userEvent.setup()
    fetchMemberSessionsMock.mockImplementation(
      (_id: number, params: { page?: number }) =>
        Promise.resolve(
          sessionsPage(params.page ?? 1, [
            {
              id: `7-${params.page ?? 1}`,
              date: '2026-08-10',
              className: {
                ar: `حصة ${params.page ?? 1}`,
                en: `Class page ${params.page ?? 1}`,
              },
              durationMinutes: 45,
              coach: 'Coach',
              status: 'attended',
            },
          ]),
        ),
    )

    function SessionsPaginationProbe() {
      const [page, setPage] = useState(1)
      const query = useMemberSessions(7, { page, per_page: 10 })
      return (
        <div>
          <button type="button" onClick={() => setPage(2)}>
            go-page-2
          </button>
          <div data-testid="session-label">
            {query.data?.data[0]?.className.en ?? ''}
          </div>
        </div>
      )
    }

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, gcTime: 0 } },
    })

    render(
      <QueryClientProvider client={client}>
        <LocaleProvider>
          <SessionsPaginationProbe />
        </LocaleProvider>
      </QueryClientProvider>,
    )

    await waitFor(() => {
      expect(fetchMemberSessionsMock).toHaveBeenCalled()
      expect(screen.getByTestId('session-label')).toHaveTextContent(
        'Class page 1',
      )
    })

    await user.click(screen.getByRole('button', { name: 'go-page-2' }))

    await waitFor(() => {
      expect(fetchMemberSessionsMock).toHaveBeenCalledWith(
        7,
        { page: 2, per_page: 10 },
        expect.anything(),
      )
      expect(screen.getByTestId('session-label')).toHaveTextContent(
        'Class page 2',
      )
    })
  })
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '../../i18n/LocaleProvider.tsx'
import { SummaryCards } from './SummaryCards.tsx'

const { fetchClubSummaryMock } = vi.hoisted(() => ({
  fetchClubSummaryMock: vi.fn(),
}))

vi.mock('../../api/club.ts', () => ({
  fetchClubSummary: fetchClubSummaryMock,
  fetchClubMembers: vi.fn(),
  fetchMemberDetail: vi.fn(),
  fetchMemberSessions: vi.fn(),
}))

function renderSummary() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  })

  return render(
    <QueryClientProvider client={client}>
      <LocaleProvider>
        <SummaryCards />
      </LocaleProvider>
    </QueryClientProvider>,
  )
}

describe('SummaryCards', () => {
  beforeEach(() => {
    fetchClubSummaryMock.mockReset()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders exactly four metrics and hides changeVsLastMonth', async () => {
    fetchClubSummaryMock.mockResolvedValue({
      totalMembers: 2000,
      activeMembers: 1500,
      sessionsThisMonth: 4200,
      averageSessionsPerMember: 2.1,
      changeVsLastMonth: 12.5,
    })

    renderSummary()

    expect(await screen.findByText('2,000')).toBeInTheDocument()
    expect(screen.getByText('1,500')).toBeInTheDocument()
    expect(screen.getByText('4,200')).toBeInTheDocument()
    expect(screen.getByText('2.1')).toBeInTheDocument()
    expect(screen.queryByText(/12\.5/)).not.toBeInTheDocument()
    expect(screen.queryByText(/change/i)).not.toBeInTheDocument()
  })

  it('shows a manual retry control after automatic retry is exhausted', async () => {
    const user = userEvent.setup()
    // useHookApi retries once automatically — both attempts must fail first.
    fetchClubSummaryMock
      .mockRejectedValueOnce(new Error('UPSTREAM_ERROR'))
      .mockRejectedValueOnce(new Error('UPSTREAM_ERROR'))
      .mockResolvedValueOnce({
        totalMembers: 10,
        activeMembers: 8,
        sessionsThisMonth: 20,
        averageSessionsPerMember: 2.0,
        changeVsLastMonth: 1,
      })

    const client = new QueryClient({
      defaultOptions: {
        queries: {
          retry: 1,
          retryDelay: 1,
          gcTime: 0,
        },
      },
    })

    render(
      <QueryClientProvider client={client}>
        <LocaleProvider>
          <SummaryCards />
        </LocaleProvider>
      </QueryClientProvider>,
    )

    expect(await screen.findByText(/couldn't load summary/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /retry/i }))

    await waitFor(() => {
      expect(screen.getByText('10')).toBeInTheDocument()
    })
    expect(fetchClubSummaryMock).toHaveBeenCalledTimes(3)
  })
})

import { configureStore } from '@reduxjs/toolkit'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axios from 'axios'
import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import authReducer from '../../store/authSlice.ts'
import { LocaleProvider } from '../../i18n/LocaleProvider.tsx'
import LoginPage from './LoginPage.tsx'

const { loginRequestMock } = vi.hoisted(() => ({
  loginRequestMock: vi.fn(),
}))

vi.mock('../../api/auth.ts', () => ({
  loginRequest: loginRequestMock,
}))

function renderLogin() {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        token: null,
        user: null,
        status: 'unauthenticated' as const,
      },
    },
  })

  return render(
    <Provider store={store}>
      <LocaleProvider>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<div>Dashboard home</div>} />
          </Routes>
        </MemoryRouter>
      </LocaleProvider>
    </Provider>,
  )
}

describe('LoginPage', () => {
  beforeEach(() => {
    loginRequestMock.mockReset()
    sessionStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('keeps sign in disabled until the email is valid', async () => {
    const user = userEvent.setup()
    renderLogin()

    const submit = screen.getByRole('button', { name: /sign in/i })
    expect(submit).toBeDisabled()

    await user.type(screen.getByLabelText('Email'), 'not-an-email')
    expect(submit).toBeDisabled()

    await user.clear(screen.getByLabelText('Email'))
    await user.type(screen.getByLabelText('Email'), 'admin@riverside.example')
    expect(submit).toBeEnabled()
    expect(loginRequestMock).not.toHaveBeenCalled()
  })

  it('shows a password validation error when email is valid', async () => {
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Email'), 'admin@riverside.example')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(await screen.findByText('Password is required.')).toBeInTheDocument()
    expect(loginRequestMock).not.toHaveBeenCalled()
  })

  it('shows API error for invalid credentials', async () => {
    const user = userEvent.setup()
    const err = new axios.AxiosError('Unauthorized')
    err.response = {
      status: 401,
      data: { message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' },
      statusText: 'Unauthorized',
      headers: {},
      config: { headers: new axios.AxiosHeaders() },
    }
    loginRequestMock.mockRejectedValue(err)

    renderLogin()

    await user.type(screen.getByLabelText('Email'), 'bad@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    expect(
      await screen.findByText(/invalid email or password/i),
    ).toBeInTheDocument()
  })

  it('navigates home after a successful login', async () => {
    const user = userEvent.setup()
    loginRequestMock.mockResolvedValue({
      token: 'test-token',
      user: {
        id: 1,
        email: 'admin@riverside.example',
        role: 'admin',
        name: { en: 'Admin', ar: 'المسؤول' },
      },
    })

    renderLogin()

    await user.type(
      screen.getByLabelText('Email'),
      'admin@riverside.example',
    )
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!')
    await user.click(screen.getByRole('button', { name: /sign in/i }))

    await waitFor(() => {
      expect(screen.getByText('Dashboard home')).toBeInTheDocument()
    })
  })
})

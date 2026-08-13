import axios from 'axios'
import type { AxiosRequestConfig } from 'axios'
import { message } from 'antd'
import { clearAuthSession, getStoredToken } from '../auth/session.ts'
import { translate, type AppLocale } from '../i18n/messages.ts'
import { apiClient } from './axios.ts'

function sessionExpiredMessage(): string {
  let locale: AppLocale = 'en'
  try {
    const stored = localStorage.getItem('rsc.ui.locale')
    if (stored === 'ar') locale = 'ar'
  } catch {
    // ignore
  }
  return translate(locale, 'auth.sessionExpired')
}



apiClient.interceptors.request.use((config) => {
  const token = getStoredToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error)
    }

    const requestUrl = error.config?.url ?? ''
    const isLoginRequest = requestUrl.includes('/api/auth/login')
    if (isLoginRequest) {
      // Invalid credentials — leave session handling to the login flow.
      return Promise.reject(error)
    }

    const code =
      typeof error.response.data === 'object' &&
      error.response.data !== null &&
      'code' in error.response.data
        ? String((error.response.data as { code?: unknown }).code ?? '')
        : ''

    if (code === 'UNAUTHENTICATED' || getStoredToken()) {
      clearAuthSession()

      // Lazy import avoids a circular dependency: store → auth API → client.
      const { store } = await import('../store/index.ts')
      const { logout } = await import('../store/authSlice.ts')
      store.dispatch(logout())

      if (window.location.pathname !== '/login') {
        message.error(sessionExpiredMessage())
        window.location.assign('/login')
      }
    }

    return Promise.reject(error)
  },
)

/**
 * Merges an optional AbortSignal into an Axios request config.
 * Later used by TanStack Query to cancel stale requests.
 */
export function withSignal(
  signal?: AbortSignal,
  config: AxiosRequestConfig = {},
): AxiosRequestConfig {
  if (!signal) return config
  return { ...config, signal }
}

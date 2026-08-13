import type { AuthUser } from '../api/types'

const SESSION_KEY = 'rsc.auth.session'

export type AuthSession = {
  token: string
  user: AuthUser
}

export function loadAuthSession(): AuthSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof (parsed as AuthSession).token !== 'string' ||
      typeof (parsed as AuthSession).user !== 'object' ||
      (parsed as AuthSession).user === null
    ) {
      return null
    }

    return parsed as AuthSession
  } catch {
    return null
  }
}

export function saveAuthSession(session: AuthSession): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearAuthSession(): void {
  sessionStorage.removeItem(SESSION_KEY)
}

export function getStoredToken(): string | null {
  return loadAuthSession()?.token ?? null
}

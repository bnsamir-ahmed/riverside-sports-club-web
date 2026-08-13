import { apiClient } from './axios'
import type { LoginRequest, LoginResponse } from './types'

export async function loginRequest(
  credentials: LoginRequest,
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>(
    '/api/auth/login',
    credentials,
  )
  return data
}

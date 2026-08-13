import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { loginRequest } from '../api/auth.ts'
import type { ApiError, AuthUser, LoginRequest, LoginResponse } from '../api/types'
import { normalizeApiError } from '../api/errors'
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from '../auth/session'

export type AuthStatus =
  | 'initializing'
  | 'authenticating'
  | 'authenticated'
  | 'unauthenticated'

export type AuthState = {
  token: string | null
  user: AuthUser | null
  status: AuthStatus
}

const initialState: AuthState = {
  token: null,
  user: null,
  status: 'initializing',
}

export const login = createAsyncThunk<
  LoginResponse,
  LoginRequest,
  { rejectValue: ApiError }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    return await loginRequest(credentials)
  } catch (error) {
    return rejectWithValue(normalizeApiError(error))
  }
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    rehydrateAuth(state) {
      const session = loadAuthSession()
      if (session) {
        state.token = session.token
        state.user = session.user
        state.status = 'authenticated'
        return
      }

      state.token = null
      state.user = null
      state.status = 'unauthenticated'
    },
    logout(state) {
      clearAuthSession()
      state.token = null
      state.user = null
      state.status = 'unauthenticated'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'authenticating'
      })
      .addCase(login.fulfilled, (state, action) => {
        state.token = action.payload.token
        state.user = action.payload.user
        state.status = 'authenticated'
        saveAuthSession({
          token: action.payload.token,
          user: action.payload.user,
        })
      })
      .addCase(login.rejected, (state) => {
        state.token = null
        state.user = null
        state.status = 'unauthenticated'
        clearAuthSession()
      })
  },
})

export const { rehydrateAuth, logout } = authSlice.actions
export default authSlice.reducer

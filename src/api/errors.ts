import axios from 'axios'
import type { ApiError } from './types'

const FALLBACK_MESSAGE = 'Something went wrong.'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined
}

function readErrors(
  value: unknown,
): Record<string, string[]> | undefined {
  if (!isRecord(value)) return undefined

  const errors: Record<string, string[]> = {}
  for (const [key, entry] of Object.entries(value)) {
    if (
      Array.isArray(entry) &&
      entry.every((item): item is string => typeof item === 'string')
    ) {
      errors[key] = entry
    }
  }

  return Object.keys(errors).length > 0 ? errors : undefined
}

/**
 * Normalizes thrown values into the API error shape documented by the mock API:
 * `{ message, code?, errors? }`.
 */
export function normalizeApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data

    if (isRecord(data)) {
      const message = readString(data.message) ?? error.message ?? FALLBACK_MESSAGE
      const code = readString(data.code)
      const errors = readErrors(data.errors)

      return {
        message,
        ...(code ? { code } : {}),
        ...(errors ? { errors } : {}),
      }
    }

    if (error.code === 'ERR_CANCELED') {
      return { message: 'Request canceled.', code: 'CANCELED' }
    }

    return { message: error.message || FALLBACK_MESSAGE }
  }

  if (error instanceof Error) {
    return { message: error.message || FALLBACK_MESSAGE }
  }

  return { message: FALLBACK_MESSAGE }
}

export function getApiErrorMessage(error: unknown): string {
  return normalizeApiError(error).message
}

export function isNotFoundError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false
  if (error.response?.status === 404) return true
  const data = error.response?.data
  return (
    typeof data === 'object' &&
    data !== null &&
    'code' in data &&
    (data as { code?: unknown }).code === 'NOT_FOUND'
  )
}

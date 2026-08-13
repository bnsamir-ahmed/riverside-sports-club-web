import { useEffect, useRef } from 'react'
import { App } from 'antd'

/**
 * Shows an Ant Design error toast when a query/request fails.
 * Uses `errorUpdatedAt` so retries that fail again toast again.
 */
export function useErrorToast(
  isError: boolean,
  errorUpdatedAt: number | undefined,
  content: string,
) {
  const { message } = App.useApp()
  const lastToastAt = useRef(0)

  useEffect(() => {
    if (!isError || !errorUpdatedAt || errorUpdatedAt === lastToastAt.current) {
      return
    }
    lastToastAt.current = errorUpdatedAt
    message.error(content)
  }, [isError, errorUpdatedAt, content, message])
}

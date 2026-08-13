import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { rehydrateAuth } from '../store/authSlice'

type AuthBootstrapProps = {
  children: ReactNode
}

export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const dispatch = useAppDispatch()
  const status = useAppSelector((state) => state.auth.status)

  useEffect(() => {
    dispatch(rehydrateAuth())
  }, [dispatch])

  if (status === 'initializing') {
    return (
      <div className="auth-boot" role="status" aria-live="polite">
        Loading…
      </div>
    )
  }

  return children
}

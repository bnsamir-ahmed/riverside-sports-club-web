import { useState } from 'react'
import type { FormEvent } from 'react'
import { App } from 'antd'
import { useNavigate } from 'react-router-dom'
import { login } from '../../store/authSlice'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import type { ApiError } from '../../api/types'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import styles from './LoginPage.module.scss'

function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { message } = App.useApp()
  const { t } = useLocale()
  const status = useAppSelector((state) => state.auth.status)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string
    password?: string
  }>({})

  const isSubmitting = status === 'authenticating'
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

  function validate(): boolean {
    const next: { email?: string; password?: string } = {}

    if (!email.trim()) {
      next.email = t('login.emailRequired')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = t('login.emailInvalid')
    }

    if (!password) {
      next.password = t('login.passwordRequired')
    }

    setFieldErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!validate()) return

    const result = await dispatch(
      login({ email: email.trim(), password }),
    )

    if (login.fulfilled.match(result)) {
      navigate('/', { replace: true })
      return
    }

    if (login.rejected.match(result)) {
      const payload = result.payload as ApiError | undefined
      message.error(payload?.message ?? t('login.invalidCredentials'))
    }
  }

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <h1 className={styles.title}>{t('login.title')}</h1>
        <p className={styles.subtitle}>{t('login.subtitle')}</p>

        <label className={styles.field}>
          <span className={styles.label}>{t('login.email')}</span>
          <input
            className={styles.input}
            type="email"
            name="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          />
          {fieldErrors.email ? (
            <span id="email-error" className={styles.fieldError}>
              {fieldErrors.email}
            </span>
          ) : null}
        </label>

        <label className={styles.field}>
          <span className={styles.label}>{t('login.password')}</span>
          <input
            className={styles.input}
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? 'password-error' : undefined
            }
          />
          {fieldErrors.password ? (
            <span id="password-error" className={styles.fieldError}>
              {fieldErrors.password}
            </span>
          ) : null}
        </label>

        <button
          className={styles.submit}
          type="submit"
          disabled={isSubmitting || !isEmailValid}
        >
          {isSubmitting ? t('login.submitting') : t('login.submit')}
        </button>
      </form>
    </main>
  )
}

export default LoginPage

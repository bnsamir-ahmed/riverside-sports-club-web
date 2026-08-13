import { Button, Segmented } from 'antd'
import { useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { logout } from '../../store/authSlice.ts'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import type { AppLocale } from '../../i18n/LocaleProvider.tsx'
import styles from './AppHeader.module.scss'

export function AppHeader() {
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const { locale, setLocale, tName, t } = useLocale()
  const location = useLocation()

  const isMemberDetail = location.pathname.startsWith('/members/')
  const title = isMemberDetail ? t('header.memberDetail') : t('header.overview')

  const displayName = user ? tName(user.name) : ''

  return (
    <header className={styles.header}>
      <div className={styles.titleBlock}>
        <p className={styles.eyebrow}>{t('header.eyebrow')}</p>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <div className={styles.actions}>
        <Segmented
          size="small"
          value={locale}
          options={[
            { label: 'EN', value: 'en' },
            { label: 'ع', value: 'ar' },
          ]}
          onChange={(value) => setLocale(value as AppLocale)}
          aria-label={t('header.language')}
        />
        {displayName ? <span className={styles.user}>{displayName}</span> : null}
        <Button type="default" onClick={() => dispatch(logout())}>
          {t('header.signOut')}
        </Button>
      </div>
    </header>
  )
}

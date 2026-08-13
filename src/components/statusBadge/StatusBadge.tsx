import type { MemberStatus } from '../../api/types.ts'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import styles from './StatusBadge.module.scss'

type StatusBadgeProps = {
  status: MemberStatus
}

/**
 * Status is never color-only: text label + filled marker shape.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useLocale()
  const label =
    status === 'active'
      ? t('members.status.active')
      : status === 'paused'
        ? t('members.status.paused')
        : t('members.status.expired')

  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.marker} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </span>
  )
}





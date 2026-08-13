import { Skeleton } from 'antd'
import { useErrorToast } from '../../hooks/useErrorToast.ts'
import { useHookApi } from '../../hooks/useHookApi.ts'
import { formatNumber } from '../../i18n/format.ts'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import styles from './SummaryCards.module.scss'

const CARD_KEYS = [
  'totalMembers',
  'activeMembers',
  'sessionsThisMonth',
  'averageSessionsPerMember',
] as const

export function SummaryCards() {
  const { t, locale } = useLocale()
  const { data, isPending, isError, isFetching, refetch, errorUpdatedAt } =
    useHookApi(['club', 'summary'])

  useErrorToast(isError, errorUpdatedAt, t('summary.loadError'))

  const labels = {
    totalMembers: t('summary.members'),
    activeMembers: t('summary.active'),
    sessionsThisMonth: t('summary.sessions'),
    averageSessionsPerMember: t('summary.average'),
  } as const

  if (isPending) {
    return (
      <section className={styles.row} aria-busy="true" aria-label={t('summary.aria')}>
        {CARD_KEYS.map((key) => (
          <article key={key} className={styles.card}>
            <p className={styles.label}>{labels[key]}</p>
            <Skeleton.Input active size="large" className={styles.skeletonValue} />
          </article>
        ))}
      </section>
    )
  }

  if (isError || !data) {
    return (
      <section className={styles.row} aria-label={t('summary.aria')}>
        <article className={styles.failedCard} role="alert">
          <div className={styles.failedHeader}>
            <span className={styles.failedLabel}>{t('summary.failed')}</span>
            <span className={styles.failedSep} aria-hidden="true">
              ·
            </span>
            <button
              type="button"
              className={styles.retryLink}
              onClick={() => {
                void refetch()
              }}
              disabled={isFetching}
            >
              {isFetching ? t('summary.retrying') : t('summary.retry')}
            </button>
          </div>
          <p className={styles.failedMessage}>{t('summary.loadError')}</p>
        </article>
      </section>
    )
  }

  const values = {
    totalMembers: formatNumber(data.totalMembers, locale),
    activeMembers: formatNumber(data.activeMembers, locale),
    sessionsThisMonth: formatNumber(data.sessionsThisMonth, locale),
    averageSessionsPerMember: formatNumber(data.averageSessionsPerMember, locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
  }


  return (
    <div className={styles.row} aria-label={t('summary.aria')}>
      {CARD_KEYS.map((key) => (
        <div key={key} className={styles.card}>
          <p className={styles.label}>{labels[key]}</p>
          <p className={styles.value}>{values[key]}</p>
        </div>
      ))}
    </div>
  )
}

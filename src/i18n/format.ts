import type { AppLocale } from './messages.ts'

/**
 * Staff dashboard uses Western digits (0–9) in both EN and AR.
 * Arabic locale still applies Arabic month/day names where relevant.
 */
function intlLocale(locale: AppLocale): string {
  return locale === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US'
}

export function formatNumber(
  value: number,
  locale: AppLocale,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat(intlLocale(locale), options).format(value)
}

export function formatDate(
  isoDate: string,
  locale: AppLocale,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  },
): string {
  return new Intl.DateTimeFormat(intlLocale(locale), options).format(
    new Date(`${isoDate}T00:00:00Z`),
  )
}

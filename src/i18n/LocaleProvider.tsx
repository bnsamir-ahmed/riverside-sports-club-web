import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import { App, ConfigProvider } from 'antd'
import enUS from 'antd/locale/en_US'
import arEG from 'antd/locale/ar_EG'
import type { LocalizedName } from '../api/types.ts'
import { translate, type AppLocale, type MessageKey } from './messages.ts'

export type { AppLocale }

type LocaleContextValue = {
  locale: AppLocale
  dir: 'ltr' | 'rtl'
  setLocale: (locale: AppLocale) => void
  toggleLocale: () => void
  t: (key: MessageKey, vars?: Record<string, string | number>) => string
  tName: (name: LocalizedName) => string
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

const STORAGE_KEY = 'rsc.ui.locale'

function readStoredLocale(): AppLocale {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

type LocaleProviderProps = {
  children: ReactNode
}

export function LocaleProvider({ children }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<AppLocale>(() => readStoredLocale())
  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr'

  const setLocale = useCallback((next: AppLocale) => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore persistence failures — locale still works in-memory.
    }
  }, [])

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'en' ? 'ar' : 'en')
  }, [locale, setLocale])

  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) =>
      translate(locale, key, vars),
    [locale],
  )

  const tName = useCallback(
    (name: LocalizedName) => (locale === 'ar' ? name.ar : name.en),
    [locale],
  )

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }, [locale, dir])

  const value = useMemo(
    () => ({ locale, dir, setLocale, toggleLocale, t, tName }),
    [locale, dir, setLocale, toggleLocale, t, tName],
  )

  return (
    <LocaleContext.Provider value={value}>
      <ConfigProvider
        locale={locale === 'ar' ? arEG : enUS}
        direction={dir}
        theme={{
          token: {
            colorPrimary: '#2B5AA7',
            colorSuccess: '#2E9E6B',
            colorWarning: '#D99A0B',
            colorError: '#D0453F',
            borderRadius: 8,
          },
        }}
      >
        <App>{children}</App>
      </ConfigProvider>
    </LocaleContext.Provider>
  )
}

export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return ctx
}

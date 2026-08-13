import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { LocaleProvider, useLocale } from './LocaleProvider.tsx'
import { formatNumber } from './format.ts'

function Probe() {
  const { locale, dir, t, setLocale } = useLocale()
  return (
    <div>
      <p data-testid="ui">{t('header.signOut')}</p>
      <p data-testid="locale">{locale}</p>
      <p data-testid="dir">{dir}</p>
      <p data-testid="number">{formatNumber(1234, locale)}</p>
      <button type="button" onClick={() => setLocale('ar')}>
        to-ar
      </button>
      <button type="button" onClick={() => setLocale('en')}>
        to-en
      </button>
    </div>
  )
}

describe('LocaleProvider', () => {
  afterEach(() => {
    cleanup()
    localStorage.clear()
    document.documentElement.lang = 'en'
    document.documentElement.dir = 'ltr'
  })

  it('switches UI strings, document lang/dir, and keeps Western digits', async () => {
    const user = userEvent.setup()
    render(
      <LocaleProvider>
        <Probe />
      </LocaleProvider>,
    )

    expect(screen.getByTestId('ui')).toHaveTextContent('Sign out')
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')

    await user.click(screen.getByRole('button', { name: 'to-ar' }))

    expect(screen.getByTestId('ui')).toHaveTextContent('تسجيل الخروج')
    expect(screen.getByTestId('dir')).toHaveTextContent('rtl')
    expect(document.documentElement.lang).toBe('ar')
    expect(document.documentElement.dir).toBe('rtl')
    expect(screen.getByTestId('number')).toHaveTextContent('1,234')
    expect(localStorage.getItem('rsc.ui.locale')).toBe('ar')
  })
})

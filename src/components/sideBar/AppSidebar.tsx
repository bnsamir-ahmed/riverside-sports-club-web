import { NavLink } from 'react-router-dom'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import styles from './AppSidebar.module.scss'

export function AppSidebar() {
  const { t } = useLocale()

  const navItems = [
    { to: '/', label: t('nav.overview'), end: true },
    { to: '/', label: t('nav.members'), end: false, disabled: true },
    // { to: '/', label: t('nav.classes'), end: false, disabled: true },
    // { to: '/', label: t('nav.reports'), end: false, disabled: true },
  ]

  return (
    <aside className={styles.sidebar} aria-label={t('nav.aria')}>
      <div className={styles.brand}>
        <span className={styles.mark} aria-hidden="true" />
        <div className={styles.brandText}>
          <span className={styles.brandName}>Riverside</span>
          <span className={styles.brandSub}>{t('brand.sub')}</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item) =>
          item.disabled ? (
            <span
              key={item.label}
              className={styles.navItemDisabled}
              title={item.label}
              aria-disabled="true"
            >
              <span className={styles.navFull}>{item.label}</span>
              <span className={styles.navShort} aria-hidden="true">
                {item.label.slice(0, 1)}
              </span>
            </span>
          ) : (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.end}
              title={item.label}
              className={({ isActive }) =>
                isActive ? `${styles.navItem} ${styles.navItemActive}` : styles.navItem
              }
            >
              <span className={styles.navFull}>{item.label}</span>
              <span className={styles.navShort} aria-hidden="true">
                {item.label.slice(0, 1)}
              </span>
            </NavLink>
          ),
        )}
      </nav>
    </aside>
  )
}

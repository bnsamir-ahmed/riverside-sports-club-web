import { Outlet } from 'react-router-dom'
import { AppHeader } from '../components/header/AppHeader.tsx'
import { AppSidebar } from '../components/sideBar/AppSidebar.tsx'
import styles from './AppShell.module.scss'

export function AppShell() {
  return (
    <div className={styles.shell}>
      <AppSidebar />
      <div className={styles.content}>
        <AppHeader />
        <main className={styles.main}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

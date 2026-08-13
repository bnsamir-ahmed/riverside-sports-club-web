import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthBootstrap } from './components/AuthBootstrap.tsx'
import { GuestRoute } from './components/GuestRoute.tsx'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { AppShell } from './layouts/AppShell.tsx'
import DashboardPage from './pages/dashBoard/DashboardPage.tsx'
import LoginPage from './pages/loginPage/LoginPage.tsx'
import MemberDetailPage from './pages/memberDetail/MemberDetailPage.tsx'

function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/members/:id" element={<MemberDetailPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthBootstrap>
    </BrowserRouter>
  )
}

export default App

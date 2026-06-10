import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Protected from './components/Protected'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Schools from './pages/Schools'
import SchoolDetail from './pages/SchoolDetail'
import Plans from './pages/Plans'
import Inquiries from './pages/Inquiries'
import AuditLogs from './pages/AuditLogs'
import AppVersion from './pages/AppVersion'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'

function Layout() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--surface-2)' }}>
      <Sidebar />
      <main style={{ flex: 1, overflowAuto: 'auto', minWidth: 0, overflowX: 'hidden' }}>
        <Outlet />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route path="/"            element={<Dashboard />} />
        <Route path="/schools"     element={<Schools />} />
        <Route path="/schools/:id" element={<SchoolDetail />} />
        <Route path="/plans"       element={<Plans />} />
        <Route path="/inquiries"   element={<Inquiries />} />
        <Route path="/audit"       element={<AuditLogs />} />
        <Route path="/app-version" element={<AppVersion />} />
        <Route path="/analytics"   element={<Analytics />} />
        <Route path="/settings"    element={<Settings />} />
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

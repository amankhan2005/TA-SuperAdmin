import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, CreditCard, MessageSquare,
  ScrollText, Smartphone, BarChart3, Settings, LogOut,
  Shield, ChevronRight,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

const NAV = [
  { to: '/',            label: 'Dashboard',   Icon: LayoutDashboard },
  { to: '/schools',     label: 'Schools',     Icon: Building2 },
  { to: '/plans',       label: 'Plans',       Icon: CreditCard },
  { to: '/inquiries',   label: 'Inquiries',   Icon: MessageSquare },
  { to: '/audit',       label: 'Audit Logs',  Icon: ScrollText },
  { to: '/app-version', label: 'App Version', Icon: Smartphone },
  { to: '/analytics',   label: 'Analytics',   Icon: BarChart3 },
  { to: '/settings',    label: 'Settings',    Icon: Settings },
]

export default function Sidebar() {
  const logout   = useAuthStore((s) => s.logout)
  const user     = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const initials = user?.email ? user.email.slice(0, 2).toUpperCase() : 'SA'

  return (
    <aside style={{ width: 240, background: 'var(--sidebar-bg)', borderRight: '1px solid var(--sidebar-border)', display: 'flex', flexDirection: 'column', minHeight: '100vh', position: 'sticky', top: 0, flexShrink: 0 }}>
      {/* Brand */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--sidebar-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, var(--teal) 0%, var(--navy-light) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={17} color="white" />
          </div>
          <div>
            <div style={{ color: '#ffffff', fontWeight: 700, fontSize: 14, letterSpacing: '-0.2px' }}>TeacherAttendence</div>
            <div style={{ color: 'rgba(19,198,179,0.8)', fontSize: 10, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase', marginTop: 1 }}>Super Admin</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
              borderRadius: 8, fontSize: 13, fontWeight: isActive ? 600 : 400,
              color: isActive ? 'var(--teal)' : 'var(--sidebar-text)',
              background: isActive ? 'var(--sidebar-active)' : 'transparent',
              textDecoration: 'none', transition: 'all 0.15s',
              border: isActive ? '1px solid rgba(19,198,179,0.15)' : '1px solid transparent',
            })}
          >
            <Icon size={15} />
            <span style={{ flex: 1 }}>{label}</span>
            {/* active indicator */}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 10px', borderTop: '1px solid var(--sidebar-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', marginBottom: 4, borderRadius: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, var(--navy-light), var(--teal-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {initials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email || 'Super Admin'}
            </div>
            <div style={{ color: 'var(--teal)', fontSize: 10, marginTop: 1 }}>Super Admin</div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 12px', borderRadius: 8, fontSize: 13, color: 'rgba(255,255,255,0.45)', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left' }}
          onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.08)' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.45)'; e.currentTarget.style.background = 'transparent' }}
        >
          <LogOut size={15} />
          Sign out
        </button>
      </div>
    </aside>
  )
}

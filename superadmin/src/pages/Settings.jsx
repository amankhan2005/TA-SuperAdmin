import { useState } from 'react'
import { authApi } from '../api/services'
import { Card, Alert } from '../components/ui'
import { Shield, Lock, Server, Globe } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

function Section({ title, icon: Icon, children }) {
  return (
    <Card style={{ padding: 0, overflow: 'hidden', marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 22px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={14} color="white" />
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{title}</span>
      </div>
      <div style={{ padding: '18px 22px' }}>
        {children}
      </div>
    </Card>
  )
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text-primary)', fontFamily: typeof value === 'string' && value.includes('://') ? 'monospace' : 'inherit' }}>{value}</span>
    </div>
  )
}

export default function Settings() {
  const user = useAuthStore(s => s.user)
  const [form, setForm]     = useState({ current: '', newPass: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError]     = useState('')

  const handleChangePassword = async () => {
    setError(''); setSuccess('')
    if (form.newPass !== form.confirm) { setError('New passwords do not match'); return }
    if (form.newPass.length < 8)       { setError('Minimum 8 characters required'); return }
    setLoading(true)
    try {
      await authApi.changePassword({ currentPassword: form.current, newPassword: form.newPass })
      setSuccess('Password updated successfully')
      setForm({ current: '', newPass: '', confirm: '' })
    } catch (err) { setError(err?.message || 'Failed to update password') }
    setLoading(false)
  }

  return (
    <div className="animate-fade-in" style={{ padding: 28, maxWidth: 680 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>Settings</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Account and platform configuration</p>
      </div>

      {/* Account */}
      <Section title="Account" icon={Lock}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: 14, background: 'var(--surface-2)', borderRadius: 10 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg, var(--navy), var(--teal-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 800, color: 'white' }}>
            {user?.email ? user.email.slice(0, 2).toUpperCase() : 'SA'}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{user?.email || 'Super Admin'}</div>
            <div style={{ fontSize: 11, color: 'var(--teal)', fontWeight: 600, marginTop: 2 }}>Super Administrator</div>
          </div>
        </div>

        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14 }}>Change Password</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            ['current', 'Current password'],
            ['newPass', 'New password'],
            ['confirm', 'Confirm new password'],
          ].map(([k, l]) => (
            <div key={k}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 5 }}>{l}</label>
              <input
                type="password" value={form[k]} onChange={e => setForm(f => ({...f, [k]: e.target.value}))}
                placeholder="••••••••"
                style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 8, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box' }}
              />
            </div>
          ))}
          <Alert type="error"   message={error} />
          <Alert type="success" message={success} />
          <button onClick={handleChangePassword} disabled={loading}
            style={{ alignSelf: 'flex-start', padding: '9px 18px', borderRadius: 8, border: 'none', background: 'var(--navy)', color: 'white', fontSize: 13, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </Section>

      {/* Platform */}
      <Section title="Platform" icon={Server}>
        <Row label="API base"       value="https://api.teacherattendance.com" />
        <Row label="Auth system"    value="JWT Bearer · 24h expiry" />
        <Row label="Rate limiting"  value="100 req/min · 10 logins/15min" />
        <Row label="Token storage"  value="localStorage (ta_sa_token)" />
        <Row label="Auto logout"    value="On 401 (expired / invalid token)" />
        <Row label="Target market"  value="Kenya · KES pricing" />
        <Row label="Password hashing" value="bcrypt · 12 rounds" />
      </Section>

      {/* Security */}
      <Section title="Security Architecture" icon={Shield}>
        <Row label="HTTPS"         value="Enforced on all endpoints" />
        <Row label="CORS"          value="Whitelist only — no wildcards" />
        <Row label="IP tracking"   value="Per audit event" />
        <Row label="Audit TTL"     value="365 days auto-expire" />
        <Row label="Passwords"     value="Never stored in plain text" />
        <Row label="Invites"       value="bcrypt-hashed · 48h expiry" />
        <Row label="Resets"        value="bcrypt-hashed · 30 min expiry" />
      </Section>

      {/* Email */}
      <Section title="Email Configuration" icon={Globe}>
        <Row label="Provider"      value="Resend" />
        <Row label="From address"  value="noreply@teacherattendance.com" />
        <Row label="Invite email"  value="Sent on school invite + resend" />
        <Row label="Reset email"   value="Sent on forgot-password request" />
      </Section>
    </div>
  )
}

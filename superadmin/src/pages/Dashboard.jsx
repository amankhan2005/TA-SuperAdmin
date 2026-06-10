import { useEffect, useState } from 'react'
import { Building2, Users, CalendarCheck, AlertTriangle, XCircle, Clock, TrendingUp, ShieldAlert, Activity } from 'lucide-react'
import { schoolsApi, auditApi, appVersionApi } from '../api/services'
import { Card, StatCard, Badge } from '../components/ui'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

function SuspiciousRow({ item }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', gap: 12 }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {item.actorEmail || item.actorId}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
          {item.action} {item.metadata?.reason ? `· ${item.metadata.reason}` : ''}
        </div>
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
      </span>
    </div>
  )
}

export default function Dashboard() {
  const [stats,   setStats]   = useState(null)
  const [audit,   setAudit]   = useState(null)
  const [version, setVersion] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.allSettled([
      schoolsApi.stats(),
      auditApi.summary(),
      appVersionApi.active(),
      schoolsApi.analytics({ months: 6 }),
    ]).then(([s, a, v, an]) => {
      if (s.status === 'fulfilled')  setStats(s.value.data?.stats || null)
      if (a.status === 'fulfilled')  setAudit(a.value.data?.summary || null)
      if (v.status === 'fulfilled')  setVersion(v.value.data?.data || null)
      if (an.status === 'fulfilled') setAnalytics(an.value.data?.analytics || null)
      setLoading(false)
    })
  }, [])

  const trend = Array.isArray(analytics?.trend) ? analytics.trend : []

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>Platform Overview</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 20 }}>
        <StatCard label="Total Schools"   value={stats?.totalSchools}     icon={Building2}     color="#0A3475" loading={loading} />
        <StatCard label="Active Schools"  value={stats?.activeSchools}    icon={TrendingUp}    color="#059669" loading={loading} />
        <StatCard label="Suspended"       value={stats?.suspendedSchools} icon={XCircle}       color="#DC2626" loading={loading} />
        <StatCard label="Pending Setup"   value={stats?.inactiveSchools}  icon={Clock}         color="#D97706" loading={loading} />
        <StatCard label="Total Teachers"  value={stats?.totalTeachers}    icon={Users}         color="#7C3AED" loading={loading} />
        <StatCard label="Today Check-ins" value={stats?.todayAttendance}  icon={CalendarCheck} color="#0D9488" loading={loading} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14, marginBottom: 20 }}>
        {/* Attendance trend */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Attendance Trend (6 months)</div>
            <Activity size={15} color="var(--text-muted)" />
          </div>
          {trend.length === 0 ? (
            <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No attendance data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={trend} margin={{ left: -20, right: 0, top: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#13C6B3" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#13C6B3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--sidebar-bg)', border: 'none', borderRadius: 8, color: 'white', fontSize: 12 }} />
                <Area type="monotone" dataKey="attendance" stroke="#13C6B3" fill="url(#grad1)" strokeWidth={2.5} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* App Version */}
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Active App Version</div>
          {loading ? (
            <div style={{ height: 100 }} className="skeleton" />
          ) : version ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 30, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'monospace', letterSpacing: '-1px' }}>v{version.latestVersion}</span>
                <Badge color={version.updateType === 'force' ? 'red' : 'teal'}>{version.updateType}</Badge>
              </div>
              {version.title && <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{version.title}</div>}
              {version.message && <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{version.message}</div>}
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
                Minimum: <span style={{ fontFamily: 'monospace', fontWeight: 600 }}>v{version.minimumVersion}</span>
              </div>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No version configured yet</p>
          )}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Suspicious Activity */}
        <Card style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldAlert size={14} color="#DC2626" />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Security Alerts</span>
            </div>
            {audit && <Badge color="red">{audit.failedLogins} failed logins</Badge>}
          </div>
          {Array.isArray(audit?.recentSuspicious) && audit.recentSuspicious.length > 0 ? (
            <div>
              {audit.recentSuspicious.slice(0, 5).map((item, i) => (
                <SuspiciousRow key={i} item={item} />
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-muted)', fontSize: 13 }}>
              {loading ? 'Loading…' : '✓ No suspicious activity'}
            </div>
          )}
        </Card>

        {/* Plan Breakdown */}
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Subscription Breakdown</div>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 48 }} />)}
            </div>
          ) : stats?.subscriptionBreakdown?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {stats.subscriptionBreakdown.map((b, i) => {
                const total = stats.subscriptionBreakdown.reduce((sum, x) => sum + x.count, 0)
                const pct = total ? Math.round((b.count / total) * 100) : 0
                const colors = ['#0A3475', '#13C6B3', '#7C3AED']
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', width: 72 }}>{b.planName}</span>
                    <div style={{ flex: 1, height: 8, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: colors[i % 3], borderRadius: 99, transition: 'width 0.6s ease' }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)', width: 24, textAlign: 'right' }}>{b.count}</span>
                  </div>
                )
              })}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>No active subscriptions</p>
          )}

          {/* Event stats */}
          {audit?.byRole && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Audit Activity by Role</div>
              {audit.byRole.map((r, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{r._id}</span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{r.count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

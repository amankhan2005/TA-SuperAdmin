import { useEffect, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { schoolsApi } from '../api/services'
import { Card, StatCard } from '../components/ui'
import { Building2, Users, CalendarCheck, ShieldAlert } from 'lucide-react'

const PIE_COLORS = ['#0A3475', '#13C6B3', '#7C3AED', '#D97706', '#059669']
const MONTHS = [3, 6, 12]

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: '#070E1C', border: 'none', borderRadius: 8, padding: '10px 14px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
        <p style={{ margin: '0 0 4px', fontSize: 11, color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ margin: '2px 0', fontSize: 13, fontWeight: 700, color: p.color }}>
            {p.name}: {p.value?.toLocaleString()}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function Analytics() {
  const [stats,     setStats]     = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [months,    setMonths]    = useState(6)
  const [loading,   setLoading]   = useState(true)

  const load = async (m) => {
    setLoading(true)
    const [s, a] = await Promise.allSettled([
      schoolsApi.stats(),
      schoolsApi.analytics({ months: m }),
    ])
    if (s.status === 'fulfilled') setStats(s.value.data?.stats || null)
    if (a.status === 'fulfilled') setAnalytics(a.value.data?.analytics || null)
    setLoading(false)
  }

  useEffect(() => { load(months) }, [months])

  const trend      = Array.isArray(analytics?.trend) ? analytics.trend : []
  const topSchools = Array.isArray(analytics?.topSchools) ? analytics.topSchools : []
  const planPie    = Array.isArray(stats?.subscriptionBreakdown)
    ? stats.subscriptionBreakdown.map(b => ({ name: b.planName, value: b.count }))
    : []

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>Analytics</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Platform-wide metrics and trends</p>
        </div>
        <div style={{ display: 'flex', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
          {MONTHS.map(m => (
            <button key={m} onClick={() => setMonths(m)}
              style={{ padding: '7px 14px', fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer', background: months === m ? 'var(--navy)' : 'transparent', color: months === m ? 'white' : 'var(--text-muted)', transition: 'all 0.15s' }}>
              {m}M
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        <StatCard label="Total Schools"        value={stats?.totalSchools}          icon={Building2}     color="#0A3475" loading={loading} />
        <StatCard label="Active Schools"       value={stats?.activeSchools}         icon={Building2}     color="#059669" loading={loading} />
        <StatCard label="Total Teachers"       value={stats?.totalTeachers}         icon={Users}         color="#7C3AED" loading={loading} />
        <StatCard label="Today's Attendance"   value={stats?.todayAttendance}       icon={CalendarCheck} color="#0D9488" loading={loading} />
        <StatCard label="Suspicious (Month)"   value={analytics?.suspiciousThisMonth} icon={ShieldAlert} color="#DC2626" loading={loading} />
      </div>

      {/* Attendance trend */}
      <Card style={{ padding: 22, marginBottom: 14 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Attendance Trend — Last {months} Months</div>
        {trend.length === 0 && !loading ? (
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No attendance data yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trend} margin={{ left: -15, right: 10, top: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="attGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#13C6B3" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#13C6B3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="attendance" name="Attendance" stroke="#13C6B3" fill="url(#attGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#13C6B3' }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        {/* School growth */}
        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>School Growth</div>
          {trend.length === 0 && !loading ? (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={trend} margin={{ left: -15, right: 10, top: 5, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0A3475" />
                    <stop offset="100%" stopColor="#1a4a8a" />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="schools" name="Schools" fill="url(#barGrad)" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Plan distribution pie */}
        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Plan Distribution</div>
          {planPie.length === 0 ? (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No active schools</div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={planPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} innerRadius={38} paddingAngle={3}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {planPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* Top schools */}
      {topSchools.length > 0 && (
        <Card style={{ padding: 22 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>Top Schools by Attendance This Month</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topSchools.map((s, i) => {
              const pct = Math.min(100, ((s.count || 0) / (topSchools[0]?.count || 1)) * 100)
              return (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--text-muted)', width: 20, textAlign: 'center' }}>{i + 1}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', flex: '0 0 180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
                  <div style={{ flex: 1, height: 8, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: `linear-gradient(90deg, var(--navy), var(--teal))`, borderRadius: 99, transition: 'width 0.8s ease' }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', width: 48, textAlign: 'right' }}>{s.count}</span>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}

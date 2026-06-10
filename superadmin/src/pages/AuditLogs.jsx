import { useEffect, useState, useRef } from 'react'
import { ShieldAlert, Filter, X, RefreshCw } from 'lucide-react'
import { auditApi } from '../api/services'
import { Card, Badge, Pagination, EmptyRow } from '../components/ui'

const ACTION_COLOR = (action) => {
  if (action?.includes('failed'))    return 'red'
  if (action?.includes('login'))     return 'blue'
  if (action?.includes('delete') || action?.includes('deactivate')) return 'red'
  if (action?.includes('create') || action?.includes('register'))   return 'green'
  if (action?.includes('update') || action?.includes('changed'))    return 'amber'
  if (action?.includes('suspicious')) return 'red'
  return 'default'
}

const EMPTY_FILTERS = { actorRole: '', action: '', from: '', to: '', actorEmail: '' }

export default function AuditLogs() {
  const [logs,    setLogs]    = useState([])
  const [summary, setSummary] = useState(null)
  const [total,   setTotal]   = useState(0)
  const [page,    setPage]    = useState(1)
  // Store filters in a ref too to avoid useCallback object-dependency loop
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [loading, setLoading] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  // Use a stable fetch function that reads from state directly
  // Avoids useCallback([filters]) object-dependency causing infinite re-renders → 429
  const fetchRef = useRef(null)

  const load = async (p = 1, f = filters) => {
    setLoading(true)
    const params = { page: p, limit: 50 }
    if (f.actorRole)  params.actorRole  = f.actorRole
    if (f.action)     params.action     = f.action
    if (f.from)       params.from       = f.from
    if (f.to)         params.to         = f.to
    if (f.actorEmail) params.actorEmail = f.actorEmail

    const [l, s] = await Promise.allSettled([
      auditApi.system(params),
      page === 1 || !summary ? auditApi.summary() : Promise.resolve(null),
    ])
    if (l.status === 'fulfilled') {
      setLogs(Array.isArray(l.value.data?.logs) ? l.value.data.logs : [])
      setTotal(l.value.data?.total || 0)
    }
    if (s.status === 'fulfilled' && s.value) setSummary(s.value.data?.summary || null)
    setLoading(false)
  }

  // Only run on mount
  useEffect(() => { load(1, EMPTY_FILTERS) }, []) // eslint-disable-line

  const applyFilters = () => { setPage(1); load(1, filters) }
  const clearFilters = () => {
    const reset = EMPTY_FILTERS
    setFilters(reset)
    setPage(1)
    load(1, reset)
  }

  const hasFilters = Object.values(filters).some(Boolean)

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>Audit Logs</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Immutable activity trail — all admin actions logged</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => load(page, filters)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            onClick={() => setShowFilters(v => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 8, border: `1px solid ${showFilters ? 'var(--navy)' : 'var(--border)'}`, background: showFilters ? 'var(--navy)' : 'var(--surface)', color: showFilters ? 'white' : 'var(--text-secondary)', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
            <Filter size={14} />
            Filters
            {hasFilters && <span style={{ width: 16, height: 16, background: '#EF4444', borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: 'white', marginLeft: 2 }}>!</span>}
          </button>
        </div>
      </div>

      {/* Summary cards */}
      {summary && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 16 }}>
          <Card style={{ padding: '14px 16px' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Failed Logins</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#DC2626', marginTop: 4, letterSpacing: '-0.5px' }}>{summary.failedLogins ?? 0}</div>
          </Card>
          <Card style={{ padding: '14px 16px' }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Suspicious Events</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#D97706', marginTop: 4, letterSpacing: '-0.5px' }}>{summary.recentSuspicious?.length ?? 0}</div>
          </Card>
          {Array.isArray(summary.byRole) && summary.byRole.map(r => (
            <Card key={r._id} style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px' }}>{r._id}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', marginTop: 4, letterSpacing: '-0.5px' }}>{r.count}</div>
            </Card>
          ))}
        </div>
      )}

      {/* Filters panel */}
      {showFilters && (
        <Card style={{ padding: 16, marginBottom: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Action</label>
              <input value={filters.action} onChange={e => setFilters(f => ({...f, action: e.target.value}))}
                placeholder="e.g. auth.login.failed"
                style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box', fontFamily: 'monospace' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Actor Email</label>
              <input value={filters.actorEmail} onChange={e => setFilters(f => ({...f, actorEmail: e.target.value}))}
                placeholder="Search email…"
                style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Role</label>
              <select value={filters.actorRole} onChange={e => setFilters(f => ({...f, actorRole: e.target.value}))}
                style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box' }}>
                <option value="">All roles</option>
                <option value="superAdmin">Super Admin</option>
                <option value="schoolAdmin">School Admin</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.4px' }}>From Date</label>
              <input type="date" value={filters.from} onChange={e => setFilters(f => ({...f, from: e.target.value}))}
                style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.4px' }}>To Date</label>
              <input type="date" value={filters.to} onChange={e => setFilters(f => ({...f, to: e.target.value}))}
                style={{ width: '100%', padding: '8px 10px', fontSize: 12, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={applyFilters}
              style={{ padding: '8px 16px', borderRadius: 7, border: 'none', background: 'var(--navy)', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              Apply Filters
            </button>
            {hasFilters && (
              <button onClick={clearFilters}
                style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '8px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={12} /> Clear
              </button>
            )}
          </div>
        </Card>
      )}

      <Card>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['Actor', 'Role', 'Action', 'Target', 'Status', 'IP', 'When'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '11px 14px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: '48px 14px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Loading…</td></tr>
              ) : logs.length === 0 ? (
                <EmptyRow colSpan={7} message="No audit logs found for selected filters" />
              ) : logs.map((l, i) => (
                <tr key={l._id || i}
                  style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '10px 14px', fontWeight: 500, color: 'var(--text-primary)', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.actorEmail || l.actorId}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4, background: l.actorRole === 'superAdmin' ? '#EFF6FF' : '#F5F3FF', color: l.actorRole === 'superAdmin' ? '#1D4ED8' : '#7C3AED' }}>
                      {l.actorRole === 'superAdmin' ? 'SA' : l.actorRole === 'schoolAdmin' ? 'Admin' : l.actorRole}
                    </span>
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    <Badge color={ACTION_COLOR(l.action)}>{l.action}</Badge>
                  </td>
                  <td style={{ padding: '10px 14px', color: 'var(--text-muted)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.targetName || l.targetId || '—'}
                  </td>
                  <td style={{ padding: '10px 14px' }}>
                    {l.status && <Badge color={l.status === 'failed' ? 'red' : 'green'}>{l.status}</Badge>}
                  </td>
                  <td style={{ padding: '10px 14px', color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 10 }}>
                    {l.ipAddress || '—'}
                  </td>
                  <td style={{ padding: '10px 14px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            {total} total events · Retained 365 days · IP tracked per event
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button disabled={page === 1} onClick={() => { const p = page - 1; setPage(p); load(p, filters) }}
              style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: page === 1 ? 'not-allowed' : 'pointer', opacity: page === 1 ? 0.4 : 1 }}>Prev</button>
            <button disabled={page * 50 >= total} onClick={() => { const p = page + 1; setPage(p); load(p, filters) }}
              style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: page * 50 >= total ? 'not-allowed' : 'pointer', opacity: page * 50 >= total ? 0.4 : 1 }}>Next</button>
          </div>
        </div>
      </Card>
    </div>
  )
}

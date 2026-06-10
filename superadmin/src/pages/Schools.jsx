import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, RefreshCw, ChevronRight, Building2, X } from 'lucide-react'
import { schoolsApi, plansApi } from '../api/services'
import { Card, Badge, Button, Input, Select, Modal, FormRow, Alert, Pagination, EmptyRow } from '../components/ui'

const statusBadge = (s) => {
  if (s === 'active')    return <Badge color="green">Active</Badge>
  if (s === 'suspended') return <Badge color="red">Suspended</Badge>
  if (s === 'inactive')  return <Badge color="amber">Pending</Badge>
  return <Badge>{s}</Badge>
}

const EMPTY_INVITE = { schoolName: '', adminEmail: '', planId: '', maxTeachers: '' }

export default function Schools() {
  const navigate = useNavigate()
  const [schools, setSchools]   = useState([])
  const [plans,   setPlans]     = useState([])
  const [search,  setSearch]    = useState('')
  const [status,  setStatus]    = useState('')
  const [page,    setPage]      = useState(1)
  const [total,   setTotal]     = useState(0)
  const [loading, setLoading]   = useState(false)
  const [showInvite, setShowInvite] = useState(false)
  const [invite,  setInvite]    = useState(EMPTY_INVITE)
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteError,   setInviteError]   = useState('')
  const [inviteSuccess, setInviteSuccess] = useState('')

  // Stable fetch — takes params directly to avoid stale closure / object-dep issues
  const loadSchools = async (s = search, st = status, p = page) => {
    setLoading(true)
    try {
      const { data } = await schoolsApi.list({ search: s, status: st, page: p, limit: 20 })
      setSchools(Array.isArray(data?.schools) ? data.schools : [])
      setTotal(data?.total || 0)
    } catch {
      setSchools([])
    }
    setLoading(false)
  }

  // Load plans once on mount
  useEffect(() => {
    loadSchools('', '', 1)
    plansApi.list()
      .then(r => setPlans(Array.isArray(r.data?.plans) ? r.data.plans : []))
      .catch(() => {})
  }, []) // eslint-disable-line

  const handleSearch = (val) => {
    setSearch(val)
    setPage(1)
    loadSchools(val, status, 1)
  }

  const handleStatusChange = (val) => {
    setStatus(val)
    setPage(1)
    loadSchools(search, val, 1)
  }

  const handlePageChange = (p) => {
    setPage(p)
    loadSchools(search, status, p)
  }

  const handleStatusToggle = async (e, school) => {
    e.stopPropagation()
    const next = school.status === 'active' ? 'suspended' : 'active'
    try { await schoolsApi.updateStatus(school.schoolId, next); loadSchools() } catch {}
  }

  const handleResend = async (e, school) => {
    e.stopPropagation()
    try { await schoolsApi.resendInvite(school.schoolId) } catch {}
  }

  const handleInvite = async () => {
    setInviteError(''); setInviteSuccess(''); setInviteLoading(true)
    try {
      const payload = {
        schoolName: invite.schoolName, adminEmail: invite.adminEmail, planId: invite.planId,
        ...(invite.maxTeachers ? { maxTeachers: parseInt(invite.maxTeachers, 10) } : {}),
      }
      await schoolsApi.invite(payload)
      setInviteSuccess('Invitation sent successfully!')
      setTimeout(() => { setShowInvite(false); setInvite(EMPTY_INVITE); setInviteSuccess(''); loadSchools() }, 1500)
    } catch (err) { setInviteError(err?.message || 'Failed to send invite') }
    setInviteLoading(false)
  }

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>Schools</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Manage all onboarded schools and their subscriptions</p>
        </div>
        <button onClick={() => { setShowInvite(true); setInvite(EMPTY_INVITE); setInviteError(''); setInviteSuccess('') }}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 8, border: 'none', background: 'var(--navy)', color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> Invite School
        </button>
      </div>

      {/* Filters */}
      <Card style={{ padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              value={search}
              onChange={e => handleSearch(e.target.value)}
              placeholder="Search schools…"
              style={{ width: '100%', padding: '8px 10px 8px 30px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box', color: 'var(--text-primary)' }}
            />
          </div>
          <select value={status} onChange={e => handleStatusChange(e.target.value)}
            style={{ padding: '8px 12px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 7, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', cursor: 'pointer' }}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Pending</option>
            <option value="suspended">Suspended</option>
          </select>
          <button onClick={() => loadSchools(search, status, page)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)', fontWeight: 600 }}>
            <RefreshCw size={12} /> Refresh
          </button>
          {(search || status) && (
            <button onClick={() => { setSearch(''); setStatus(''); setPage(1); loadSchools('', '', 1) }}
              style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '8px 10px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <X size={11} /> Clear
            </button>
          )}
        </div>
      </Card>

      <Card>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['School', 'Admin / Email', 'Plan', 'Teachers', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '11px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Loading…</td></tr>
              ) : schools.length === 0 ? (
                <EmptyRow colSpan={7} message="No schools found" />
              ) : schools.map(s => (
                <tr key={s._id}
                  onClick={() => navigate(`/schools/${s.schoolId}`)}
                  style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, var(--navy), var(--teal-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Building2 size={14} color="white" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{s.city}, {s.state}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: 12 }}>{s.adminName || '—'}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.adminEmail}</div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{s.planName || '—'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-secondary)' }}>{s.teacherCount ?? '—'} / {s.maxTeachers ?? '—'}</td>
                  <td style={{ padding: '12px 16px' }}>{statusBadge(s.status)}</td>
                  <td style={{ padding: '12px 16px', fontSize: 11, color: 'var(--text-muted)' }}>{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : '—'}</td>
                  <td style={{ padding: '12px 16px' }} onClick={e => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {s.status === 'inactive' && (
                        <button onClick={e => handleResend(e, s)}
                          style={{ fontSize: 11, fontWeight: 600, color: '#2563EB', background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}>
                          Resend
                        </button>
                      )}
                      {s.status !== 'inactive' && (
                        <button onClick={e => handleStatusToggle(e, s)}
                          style={{ fontSize: 11, fontWeight: 600, color: s.status === 'active' ? '#DC2626' : '#059669', background: s.status === 'active' ? '#FEF2F2' : '#ECFDF5', border: `1px solid ${s.status === 'active' ? '#FECACA' : '#A7F3D0'}`, borderRadius: 6, padding: '4px 8px', cursor: 'pointer' }}>
                          {s.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                      <ChevronRight size={14} color="var(--text-muted)" style={{ marginTop: 2 }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={total} perPage={20} onPageChange={handlePageChange} />
      </Card>

      {/* Invite Modal */}
      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Invite New School" maxWidth={460}>
        <FormRow>
          <Input label="School Name" value={invite.schoolName} onChange={e => setInvite(f => ({...f, schoolName: e.target.value}))} placeholder="Nairobi Academy" />
          <Input label="Admin Email" type="email" value={invite.adminEmail} onChange={e => setInvite(f => ({...f, adminEmail: e.target.value}))} placeholder="admin@school.ac.ke" />
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Subscription Plan</label>
            <select value={invite.planId} onChange={e => setInvite(f => ({...f, planId: e.target.value}))}
              style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 8, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box' }}>
              <option value="">Select plan…</option>
              {plans.map(p => <option key={p._id} value={p._id}>{p.name} — {p.maxTeachers} teachers · KES {p.price}/mo</option>)}
            </select>
          </div>
          <Input label="Max Teachers Override (optional)" type="number" value={invite.maxTeachers} onChange={e => setInvite(f => ({...f, maxTeachers: e.target.value}))} placeholder="Leave blank to use plan default" />
          <Alert type="error"   message={inviteError} />
          <Alert type="success" message={inviteSuccess} />
        </FormRow>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={() => setShowInvite(false)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>Cancel</button>
          <button onClick={handleInvite} disabled={inviteLoading || !invite.schoolName || !invite.adminEmail || !invite.planId}
            style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'var(--navy)', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: 'white', opacity: (inviteLoading || !invite.schoolName || !invite.adminEmail || !invite.planId) ? 0.5 : 1 }}>
            {inviteLoading ? 'Sending…' : 'Send Invite'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

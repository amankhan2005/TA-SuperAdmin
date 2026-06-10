import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, Users, CalendarCheck, RefreshCw, ExternalLink } from 'lucide-react'
import { schoolsApi, auditApi, plansApi } from '../api/services'
import { Card, Badge, Button, Modal, Select, Alert } from '../components/ui'

const statusBadge = (s) => {
  if (s === 'active')    return <Badge color="green">Active</Badge>
  if (s === 'suspended') return <Badge color="red">Suspended</Badge>
  if (s === 'inactive')  return <Badge color="amber">Pending Setup</Badge>
  return <Badge>{s}</Badge>
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'center' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
      <span style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 500, maxWidth: '60%', textAlign: 'right' }}>{value || '—'}</span>
    </div>
  )
}

export default function SchoolDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [school,     setSchool]     = useState(null)
  const [logs,       setLogs]       = useState([])
  const [attendance, setAttendance] = useState([])
  const [plans,      setPlans]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [showPlan,   setShowPlan]   = useState(false)
  const [planId,     setPlanId]     = useState('')
  const [planSaving, setPlanSaving] = useState(false)
  const [planError,  setPlanError]  = useState('')

  useEffect(() => {
    load()
    plansApi.list().then(r => setPlans(r.data?.plans || [])).catch(() => {})
  }, [id])

  const load = async () => {
    setLoading(true)
    try {
      const [s, l, a] = await Promise.allSettled([
        schoolsApi.getById(id),
        auditApi.bySchool(id),
        schoolsApi.getAttendance(id, {}),
      ])
      if (s.status === 'fulfilled') setSchool(s.value.data?.school || null)
      if (l.status === 'fulfilled') setLogs(l.value.data?.logs || [])
      if (a.status === 'fulfilled') setAttendance(a.value.data?.records || [])
    } catch {}
    setLoading(false)
  }

  const handleStatusToggle = async () => {
    if (!school) return
    const next = school.status === 'active' ? 'suspended' : 'active'
    await schoolsApi.updateStatus(school.schoolId, next).catch(() => {})
    load()
  }

  const handleResend = async () => {
    if (!school) return
    await schoolsApi.resendInvite(school.schoolId).catch(() => {})
  }

  const handlePlanSave = async () => {
    setPlanError(''); setPlanSaving(true)
    try {
      await schoolsApi.updatePlan(school.schoolId, planId)
      setShowPlan(false)
      load()
    } catch (err) { setPlanError(err?.message || 'Failed') }
    setPlanSaving(false)
  }

  if (loading) return (
    <div style={{ padding: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)', fontSize: 13 }}>Loading…</div>
  )
  if (!school) return (
    <div style={{ padding: 28, color: 'var(--text-muted)', fontSize: 13 }}>School not found.</div>
  )

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      {/* Back */}
      <button onClick={() => navigate('/schools')}
        style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, marginBottom: 20, fontWeight: 500 }}>
        <ArrowLeft size={14} /> Schools
      </button>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--surface-2)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
            {school.logoUrl ? <img src={school.logoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Building2 size={22} color="var(--text-muted)" />}
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>{school.name}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
              {statusBadge(school.status)}
              {school.subscriptionPlan?.name && <Badge color="blue">{school.subscriptionPlan.name}</Badge>}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {school.status === 'active' && <button onClick={handleStatusToggle} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Suspend School</button>}
          {school.status === 'suspended' && <button onClick={handleStatusToggle} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #A7F3D0', background: '#ECFDF5', color: '#059669', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Reactivate School</button>}
          {school.status === 'inactive' && school.inviteEmail && <button onClick={handleResend} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}><RefreshCw size={12} /> Resend Invite</button>}
          <button onClick={() => { setShowPlan(true); setPlanId(school.subscriptionPlan?._id || ''); setPlanError('') }}
            style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: 'var(--navy)', color: 'white', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            Change Plan
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        {/* Stats */}
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 16 }}>Stats</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: 'Teachers', value: `${school.teacherCount ?? 0} / ${school.maxTeachers}`, Icon: Users },
              { label: "Today's Attendance", value: attendance.length, Icon: CalendarCheck },
            ].map(({ label, value, Icon }) => (
              <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <Icon size={14} color="var(--text-muted)" />
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>{value}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Details */}
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>School Details</div>
          <InfoRow label="School ID"  value={<code style={{ fontSize: 11, background: 'var(--surface-2)', padding: '2px 6px', borderRadius: 4 }}>{school.schoolId}</code>} />
          <InfoRow label="City"       value={school.city !== 'Pending' ? school.city : '—'} />
          <InfoRow label="State"      value={school.state !== 'Pending' ? school.state : '—'} />
          <InfoRow label="Phone"      value={school.phone !== 'Pending' ? school.phone : '—'} />
          {school.website && <InfoRow label="Website" value={<a href={school.website} target="_blank" rel="noreferrer" style={{ color: 'var(--navy)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>{school.website} <ExternalLink size={11} /></a>} />}
          <InfoRow label="Registered" value={school.createdAt ? new Date(school.createdAt).toLocaleDateString() : '—'} />
        </Card>
      </div>

      {/* Today's Attendance */}
      {attendance.length > 0 && (
        <Card style={{ marginBottom: 14 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
            Today's Attendance ({attendance.length})
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  {['Teacher', 'Email', 'Marked At', 'Method'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '9px 16px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {attendance.slice(0, 10).map((r, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 16px', fontWeight: 500 }}>{r.teacher?.name || '—'}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{r.teacher?.email || '—'}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{r.markedAt ? new Date(r.markedAt).toLocaleTimeString() : '—'}</td>
                    <td style={{ padding: '10px 16px' }}><Badge color="teal">{r.method || 'wifi'}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Audit Logs */}
      {logs.length > 0 && (
        <Card>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
            Activity Log ({logs.length})
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  {['Actor', 'Action', 'Target', 'When'].map(h => (
                    <th key={h} style={{ textAlign: 'left', padding: '9px 16px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 20).map((l, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{l.actorEmail}</td>
                    <td style={{ padding: '10px 16px', fontFamily: 'monospace', fontSize: 11, color: 'var(--text-primary)' }}>{l.action}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{l.targetName || l.targetId || '—'}</td>
                    <td style={{ padding: '10px 16px', color: 'var(--text-muted)' }}>{l.createdAt ? new Date(l.createdAt).toLocaleString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Change Plan Modal */}
      <Modal open={showPlan} onClose={() => setShowPlan(false)} title="Change Subscription Plan">
        <Select label="New Plan" value={planId} onChange={e => setPlanId(e.target.value)}>
          <option value="">Select plan…</option>
          {plans.map(p => <option key={p._id} value={p._id}>{p.name} — KES {p.price?.toLocaleString()}/mo ({p.maxTeachers} teachers)</option>)}
        </Select>
        <Alert type="error" message={planError} />
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={() => setShowPlan(false)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>Cancel</button>
          <button onClick={handlePlanSave} disabled={planSaving || !planId} style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'var(--navy)', fontSize: 13, fontWeight: 700, cursor: 'pointer', color: 'white', opacity: planSaving || !planId ? 0.5 : 1 }}>
            {planSaving ? 'Saving…' : 'Update Plan'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

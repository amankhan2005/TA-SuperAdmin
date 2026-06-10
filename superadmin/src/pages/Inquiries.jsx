import { useEffect, useState } from 'react'
import { Trash2, MessageSquare, Phone, Globe, Users } from 'lucide-react'
import { inquiriesApi } from '../api/services'
import { Card, Badge, Modal, Alert, Pagination, EmptyRow } from '../components/ui'

const STATUS_CONFIG = {
  new:            { color: 'blue',    label: 'New' },
  contacted:      { color: 'purple',  label: 'Contacted' },
  demo_scheduled: { color: 'amber',   label: 'Demo Scheduled' },
  converted:      { color: 'green',   label: 'Converted' },
  closed:         { color: 'default', label: 'Closed' },
}

const STATUS_OPTIONS = ['new', 'contacted', 'demo_scheduled', 'converted', 'closed']

export default function Inquiries() {
  const [inquiries,    setInquiries]    = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [page,         setPage]         = useState(1)
  const [total,        setTotal]        = useState(0)
  const [statusCounts, setStatusCounts] = useState({})
  const [loading,      setLoading]      = useState(false)
  const [selected,     setSelected]     = useState(null)
  const [notes,        setNotes]        = useState('')
  const [saving,       setSaving]       = useState(false)
  const [saveMsg,      setSaveMsg]      = useState('')

  // Stable fetch — takes params directly
  const load = async (st = statusFilter, p = page) => {
    setLoading(true)
    try {
      const { data } = await inquiriesApi.list({ status: st, page: p, limit: 20 })
      setInquiries(Array.isArray(data?.inquiries) ? data.inquiries : [])
      setTotal(data?.total || 0)
      setStatusCounts(data?.statusCounts || {})
    } catch { setInquiries([]) }
    setLoading(false)
  }

  useEffect(() => { load('', 1) }, []) // eslint-disable-line

  const handleStatusFilter = (s) => {
    const next = statusFilter === s ? '' : s
    setStatusFilter(next)
    setPage(1)
    load(next, 1)
  }

  const handlePageChange = (p) => { setPage(p); load(statusFilter, p) }

  const handleStatusUpdate = async (id, s) => {
    setSaving(true); setSaveMsg('')
    try {
      await inquiriesApi.updateStatus(id, { status: s, notes })
      setSaveMsg('Updated!')
      setTimeout(() => { setSelected(null); setNotes(''); setSaveMsg(''); load() }, 800)
    } catch {}
    setSaving(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this inquiry?')) return
    await inquiriesApi.delete(id).catch(() => {})
    setSelected(null)
    load()
  }

  const openDetail = (q) => { setSelected(q); setNotes(q.notes || ''); setSaveMsg('') }
  const cfg = (s) => STATUS_CONFIG[s] || { color: 'default', label: s }

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>School Inquiries</h1>
        <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>CRM pipeline for prospective schools</p>
      </div>

      {/* Status filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        <button
          onClick={() => { setStatusFilter(''); setPage(1); load('', 1) }}
          style={{ padding: '6px 12px', borderRadius: 20, border: `1px solid ${statusFilter === '' ? 'var(--navy)' : 'var(--border)'}`, background: statusFilter === '' ? 'var(--navy)' : 'var(--surface)', color: statusFilter === '' ? 'white' : 'var(--text-secondary)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
          All ({total})
        </button>
        {STATUS_OPTIONS.map(s => (
          <button key={s}
            onClick={() => handleStatusFilter(s)}
            style={{ padding: '6px 12px', borderRadius: 20, border: `1px solid ${statusFilter === s ? 'var(--navy)' : 'var(--border)'}`, background: statusFilter === s ? 'var(--navy)' : 'var(--surface)', color: statusFilter === s ? 'white' : 'var(--text-secondary)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
            {s.replace('_', ' ')} {statusCounts[s] != null ? `(${statusCounts[s]})` : ''}
          </button>
        ))}
      </div>

      <Card>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['School', 'Contact', 'Country', 'Teachers', 'Status', 'Received', ''].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '11px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Loading…</td></tr>
              ) : inquiries.length === 0 ? (
                <EmptyRow colSpan={7} message="No inquiries found" />
              ) : inquiries.map(q => (
                <tr key={q._id}
                  onClick={() => openDetail(q)}
                  style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{q.schoolName}</div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: 12 }}>{q.contactPerson}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{q.email}</div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{q.country}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{q.teacherCount}</td>
                  <td style={{ padding: '12px 16px' }}><Badge color={cfg(q.status).color}>{cfg(q.status).label}</Badge></td>
                  <td style={{ padding: '12px 16px', fontSize: 11, color: 'var(--text-muted)' }}>{q.createdAt ? new Date(q.createdAt).toLocaleDateString() : '—'}</td>
                  <td style={{ padding: '12px 16px' }} onClick={e => e.stopPropagation()}>
                    <button onClick={() => handleDelete(q._id)} style={{ padding: '5px', borderRadius: 6, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}
                      onMouseEnter={e => { e.currentTarget.style.color = '#DC2626'; e.currentTarget.style.background = '#FEF2F2' }}
                      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent' }}>
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} total={total} perPage={20} onPageChange={handlePageChange} />
      </Card>

      {/* Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.schoolName} maxWidth={520}>
        {selected && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              {[
                { icon: MessageSquare, label: 'Contact', value: `${selected.contactPerson} · ${selected.email}` },
                { icon: Phone,         label: 'Phone',   value: selected.phone },
                { icon: Globe,         label: 'Country', value: selected.country },
                { icon: Users,         label: 'Teachers',value: selected.teacherCount },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <Icon size={12} color="var(--text-muted)" />
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-primary)' }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>Status:</span>
              <Badge color={cfg(selected.status).color}>{cfg(selected.status).label}</Badge>
            </div>

            {selected.message && (
              <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 14, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 14 }}>
                {selected.message}
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Internal Notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="Add your notes here…"
                style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 8, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }} />
            </div>

            {saveMsg && <Alert type="success" message={saveMsg} />}

            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Move to status</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
              {STATUS_OPTIONS.filter(s => s !== selected.status).map(s => (
                <button key={s} disabled={saving} onClick={() => handleStatusUpdate(selected._id, s)}
                  style={{ padding: '7px 12px', borderRadius: 7, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--text-secondary)', opacity: saving ? 0.5 : 1 }}>
                  {s.replace('_', ' ')}
                </button>
              ))}
            </div>
            <button onClick={() => handleDelete(selected._id)}
              style={{ width: '100%', padding: '9px', borderRadius: 8, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              Delete Inquiry
            </button>
          </>
        )}
      </Modal>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react'
import { plansApi } from '../api/services'
import { Card, Badge, Modal, Input, Alert, FormRow } from '../components/ui'

const FEATURES = [
  { key: 'wifiAttendance',    label: 'WiFi Attendance',    desc: 'Mark attendance via school WiFi network' },
  { key: 'qrAttendance',     label: 'QR Code Attendance', desc: 'QR code scanning with selfie verification' },
  { key: 'monthlyReports',   label: 'Monthly Reports',    desc: 'Downloadable attendance reports' },
  { key: 'analyticsReports', label: 'Analytics Reports',  desc: 'Advanced analytics dashboard for school admin' },
  { key: 'prioritySupport',  label: 'Priority Support',   desc: 'Dedicated support channel' },
]

const EMPTY = { name: '', maxTeachers: '', price: '', features: {} }
const PLAN_COLORS = { Basic: '#0A3475', Pro: '#13C6B3', Enterprise: '#7C3AED' }

export default function Plans() {
  const [plans, setPlans]         = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [form,      setForm]      = useState(EMPTY)
  const [loading,   setLoading]   = useState(false)
  const [fetchLoading, setFetchLoading] = useState(true)
  const [error,     setError]     = useState('')

  const load = async () => {
    setFetchLoading(true)
    try {
      const { data } = await plansApi.list()
      setPlans(Array.isArray(data?.plans) ? data.plans : [])
    } catch { setPlans([]) }
    setFetchLoading(false)
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setShowModal(true) }
  const openEdit   = (p) => {
    setEditing(p._id)
    setForm({ name: p.name, maxTeachers: String(p.maxTeachers), price: String(p.price), features: p.features || {} })
    setError(''); setShowModal(true)
  }

  const handleSave = async () => {
    setError(''); setLoading(true)
    try {
      const payload = { ...form, maxTeachers: parseInt(form.maxTeachers, 10), price: parseFloat(form.price) }
      if (editing) await plansApi.update(editing, payload)
      else         await plansApi.create(payload)
      setShowModal(false); load()
    } catch (err) { setError(err?.message || 'Failed to save plan') }
    setLoading(false)
  }

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this plan? Schools on it will remain, but it won\'t be available for new invites.')) return
    await plansApi.deactivate(id).catch(() => {})
    load()
  }

  const toggleFeature = (key) => setForm(f => ({ ...f, features: { ...f.features, [key]: !f.features[key] } }))

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>Subscription Plans</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Manage pricing tiers and feature access</p>
        </div>
        <button onClick={openCreate}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 8, border: 'none', background: 'var(--navy)', color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> Create Plan
        </button>
      </div>

      {fetchLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 320, borderRadius: 12 }} />)}
        </div>
      ) : plans.length === 0 ? (
        <Card style={{ padding: 48, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No plans yet. Create your first subscription plan.</p>
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {plans.map(p => {
            const color = PLAN_COLORS[p.name] || '#0A3475'
            return (
              <Card key={p._id} style={{ padding: 0, overflow: 'hidden', transition: 'box-shadow 0.2s' }}>
                {/* Header */}
                <div style={{ background: color, padding: '20px 22px 24px', position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 4 }}>Plan</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: 'white', letterSpacing: '-0.5px' }}>{p.name}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 26, fontWeight: 900, color: 'white', letterSpacing: '-1px', lineHeight: 1 }}>
                        KES {p.price?.toLocaleString()}
                      </div>
                      <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 2 }}>per month</div>
                    </div>
                  </div>
                  <div style={{ marginTop: 14, display: 'inline-block', background: 'rgba(255,255,255,0.15)', borderRadius: 6, padding: '4px 10px', fontSize: 12, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
                    Up to {p.maxTeachers} teachers
                  </div>
                </div>

                {/* Features */}
                <div style={{ padding: '18px 22px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 12 }}>Features</div>
                  {FEATURES.map(f => (
                    <div key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '7px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ width: 20, height: 20, borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', background: p.features?.[f.key] ? '#ECFDF5' : 'var(--surface-2)', flexShrink: 0 }}>
                        {p.features?.[f.key] ? <Check size={11} color="#059669" strokeWidth={3} /> : <X size={11} color="var(--text-muted)" />}
                      </div>
                      <span style={{ fontSize: 12, color: p.features?.[f.key] ? 'var(--text-primary)' : 'var(--text-muted)', fontWeight: p.features?.[f.key] ? 500 : 400 }}>{f.label}</span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div style={{ padding: '12px 22px 18px', display: 'flex', gap: 8 }}>
                  <button onClick={() => openEdit(p)}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: 'var(--text-secondary)' }}>
                    <Pencil size={13} /> Edit
                  </button>
                  <button onClick={() => handleDeactivate(p._id)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 12px', borderRadius: 8, border: '1px solid #FECACA', background: '#FEF2F2', fontSize: 12, fontWeight: 600, cursor: 'pointer', color: '#DC2626' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Plan' : 'Create Plan'}>
        <FormRow>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Plan name</label>
            <select value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
              style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 8, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)', boxSizing: 'border-box' }}>
              <option value="">Select…</option>
              {['Basic', 'Pro', 'Enterprise'].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <Input label="Price (KES/month)" type="number" value={form.price} onChange={e => setForm(f => ({...f, price: e.target.value}))} placeholder="e.g. 2000" />
          <Input label="Max teachers" type="number" value={form.maxTeachers} onChange={e => setForm(f => ({...f, maxTeachers: e.target.value}))} placeholder="e.g. 50" />
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10 }}>Feature access</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {FEATURES.map(f => (
                <label key={f.key} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer', padding: '8px 12px', borderRadius: 8, border: `1px solid ${form.features[f.key] ? 'var(--teal)' : 'var(--border)'}`, background: form.features[f.key] ? '#F0FDFA' : 'transparent', transition: 'all 0.15s' }}>
                  <input type="checkbox" checked={!!form.features[f.key]} onChange={() => toggleFeature(f.key)} style={{ marginTop: 2, cursor: 'pointer', accentColor: 'var(--teal)' }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)' }}>{f.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{f.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <Alert type="error" message={error} />
        </FormRow>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>Cancel</button>
          <button onClick={handleSave} disabled={loading} style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'var(--navy)', fontSize: 13, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', color: 'white', opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Saving…' : editing ? 'Update Plan' : 'Create Plan'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Plus, Trash2, CheckCircle2, Smartphone, Zap, AlertTriangle } from 'lucide-react'
import { appVersionApi } from '../api/services'
import { Card, Badge, Modal, Input, Alert, FormRow } from '../components/ui'

const EMPTY = { latestVersion: '', minimumVersion: '', updateType: 'optional', title: '', message: '', androidUrl: '', iosUrl: '' }

export default function AppVersion() {
  const [active,    setActive]    = useState(null)
  const [history,   setHistory]   = useState([])
  const [showModal, setShowModal] = useState(false)
  const [form,      setForm]      = useState(EMPTY)
  const [loading,   setLoading]   = useState(false)
  const [formError, setFormError] = useState('')
  const [fetchLoading, setFetchLoading] = useState(true)

  const load = async () => {
    setFetchLoading(true)
    const [a, h] = await Promise.allSettled([
      appVersionApi.active(),
      appVersionApi.history(),
    ])
    if (a.status === 'fulfilled') setActive(a.value.data?.data || null)
    if (h.status === 'fulfilled') setHistory(Array.isArray(h.value.data?.versions) ? h.value.data.versions : [])
    setFetchLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    setFormError(''); setLoading(true)
    try {
      await appVersionApi.create(form)
      setShowModal(false); setForm(EMPTY); load()
    } catch (err) { setFormError(err?.message || 'Failed to create version') }
    setLoading(false)
  }

  const handleActivate = async (id) => {
    await appVersionApi.activate(id).catch(() => {})
    load()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this version record?')) return
    await appVersionApi.delete(id).catch(() => {})
    load()
  }

  return (
    <div className="animate-fade-in" style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.4px' }}>App Version Control</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>Manage mobile app update prompts and force-upgrade requirements</p>
        </div>
        <button onClick={() => { setForm(EMPTY); setFormError(''); setShowModal(true) }}
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 16px', borderRadius: 8, border: 'none', background: 'var(--navy)', color: 'white', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <Plus size={15} /> New Version
        </button>
      </div>

      {/* Active version hero */}
      {fetchLoading ? (
        <div className="skeleton" style={{ height: 160, borderRadius: 12, marginBottom: 16 }} />
      ) : active ? (
        <div style={{ marginBottom: 16, borderRadius: 14, overflow: 'hidden', position: 'relative' }}>
          <div style={{ background: active.updateType === 'force' ? 'linear-gradient(135deg, #7F1D1D, #DC2626)' : 'linear-gradient(135deg, var(--navy-dark), var(--navy-light))', padding: '24px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Smartphone size={14} color="rgba(255,255,255,0.6)" />
                  <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Active Version Config</span>
                </div>
                <div style={{ fontSize: 40, fontWeight: 900, color: 'white', letterSpacing: '-2px', fontFamily: 'monospace', lineHeight: 1 }}>
                  v{active.latestVersion}
                </div>
                {active.title && <div style={{ fontSize: 15, fontWeight: 600, color: 'rgba(255,255,255,0.9)', marginTop: 8 }}>{active.title}</div>}
                {active.message && <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4, maxWidth: 500 }}>{active.message}</div>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: active.updateType === 'force' ? 'rgba(255,255,255,0.15)' : 'rgba(19,198,179,0.25)', borderRadius: 8, padding: '8px 12px', marginBottom: 12 }}>
                  {active.updateType === 'force' ? <AlertTriangle size={14} color="white" /> : <Zap size={14} color="var(--teal)" />}
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'white' }}>{active.updateType === 'force' ? 'Force Update' : 'Optional Update'}</span>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
                  Min version: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>v{active.minimumVersion}</span>
                </div>
                {active.androidUrl && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>Android ✓</div>}
                {active.iosUrl     && <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>iOS ✓</div>}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <Card style={{ padding: 28, marginBottom: 16, textAlign: 'center' }}>
          <Smartphone size={28} color="var(--text-muted)" style={{ marginBottom: 10 }} />
          <p style={{ color: 'var(--text-muted)', fontSize: 14, margin: 0 }}>No active version configured. Create one to control mobile app updates.</p>
        </Card>
      )}

      {/* History table */}
      <Card>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>Version History ({history.length})</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                {['Version', 'Min', 'Update', 'Title', 'Stores', 'Active', 'Created', 'Actions'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 10, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fetchLoading ? (
                <tr><td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>Loading…</td></tr>
              ) : history.length === 0 ? (
                <tr><td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>No version history</td></tr>
              ) : history.map(v => (
                <tr key={v._id}
                  style={{ borderBottom: '1px solid var(--border)', background: v.isActive ? '#F0FDFA' : 'transparent', transition: 'background 0.1s' }}
                  onMouseEnter={e => { if (!v.isActive) e.currentTarget.style.background = 'var(--surface-2)' }}
                  onMouseLeave={e => { if (!v.isActive) e.currentTarget.style.background = 'transparent' }}>
                  <td style={{ padding: '11px 14px', fontFamily: 'monospace', fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>v{v.latestVersion}</td>
                  <td style={{ padding: '11px 14px', fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: 11 }}>v{v.minimumVersion}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <Badge color={v.updateType === 'force' ? 'red' : 'teal'}>{v.updateType}</Badge>
                  </td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-secondary)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v.title || '—'}</td>
                  <td style={{ padding: '11px 14px', fontSize: 11, color: 'var(--text-muted)' }}>
                    {v.androidUrl ? '🤖 ' : ''}{v.iosUrl ? '🍎' : ''}
                    {!v.androidUrl && !v.iosUrl ? '—' : ''}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    {v.isActive && <Badge color="teal">Active</Badge>}
                  </td>
                  <td style={{ padding: '11px 14px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {v.createdAt ? new Date(v.createdAt).toLocaleDateString() : '—'}
                    {v.createdBy && <div style={{ fontSize: 10, marginTop: 1, color: 'var(--text-muted)' }}>{v.createdBy}</div>}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {!v.isActive && (
                        <button onClick={() => handleActivate(v._id)}
                          style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: '#059669', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 6, padding: '4px 9px', cursor: 'pointer' }}>
                          <CheckCircle2 size={11} /> Activate
                        </button>
                      )}
                      {!v.isActive && (
                        <button onClick={() => handleDelete(v._id)}
                          style={{ padding: '4px 7px', borderRadius: 6, border: '1px solid #FECACA', background: '#FEF2F2', color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                          <Trash2 size={11} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="New Version Configuration" maxWidth={500}>
        <FormRow>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label="Latest version (semver)" value={form.latestVersion} onChange={e => setForm(f => ({...f, latestVersion: e.target.value}))} placeholder="2.4.1" style={{ fontFamily: 'monospace' }} />
            <Input label="Minimum version (semver)" value={form.minimumVersion} onChange={e => setForm(f => ({...f, minimumVersion: e.target.value}))} placeholder="2.0.0" style={{ fontFamily: 'monospace' }} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Update type</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {['optional', 'force'].map(t => (
                <label key={t} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, border: `1px solid ${form.updateType === t ? (t === 'force' ? '#FECACA' : 'var(--teal)') : 'var(--border)'}`, background: form.updateType === t ? (t === 'force' ? '#FEF2F2' : '#F0FDFA') : 'transparent', cursor: 'pointer', transition: 'all 0.15s' }}>
                  <input type="radio" name="updateType" value={t} checked={form.updateType === t} onChange={() => setForm(f => ({...f, updateType: t}))} style={{ accentColor: t === 'force' ? '#DC2626' : 'var(--teal)' }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>{t}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{t === 'force' ? 'Blocks app until updated' : 'Dismissible prompt'}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <Input label="Title" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} placeholder="What's new in this version" />
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>Update message (shown to users)</label>
            <textarea value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))} rows={2}
              placeholder="Bug fixes and improvements…"
              style={{ width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)', borderRadius: 8, outline: 'none', background: 'var(--surface)', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit', color: 'var(--text-primary)' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Input label="Android store URL (optional)" value={form.androidUrl} onChange={e => setForm(f => ({...f, androidUrl: e.target.value}))} placeholder="https://play.google.com/…" />
            <Input label="iOS store URL (optional)" value={form.iosUrl} onChange={e => setForm(f => ({...f, iosUrl: e.target.value}))} placeholder="https://apps.apple.com/…" />
          </div>
          <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#1E40AF' }}>
            ℹ Creating a new version will automatically deactivate the current active config.
          </div>
          <Alert type="error" message={formError} />
        </FormRow>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={() => setShowModal(false)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 13, cursor: 'pointer', color: 'var(--text-secondary)' }}>Cancel</button>
          <button onClick={handleCreate} disabled={loading} style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'var(--navy)', fontSize: 13, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', color: 'white', opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Creating…' : 'Create & Activate'}
          </button>
        </div>
      </Modal>
    </div>
  )
}

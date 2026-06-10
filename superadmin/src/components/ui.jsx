// Shared UI primitives

export function Card({ children, style, className }) {
  return (
    <div
      className={className}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-sm)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function Badge({ children, color = 'default' }) {
  const colors = {
    green:  { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
    red:    { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
    amber:  { bg: '#FFFBEB', color: '#D97706', border: '#FDE68A' },
    blue:   { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' },
    purple: { bg: '#F5F3FF', color: '#7C3AED', border: '#DDD6FE' },
    teal:   { bg: '#F0FDFA', color: '#0D9488', border: '#99F6E4' },
    default:{ bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' },
  }
  const c = colors[color] || colors.default
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600,
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      letterSpacing: '0.3px',
    }}>
      {children}
    </span>
  )
}

export function Skeleton({ width = '100%', height = 20, style }) {
  return <div className="skeleton" style={{ width, height, ...style }} />
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
      <div>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>{title}</h1>
        {subtitle && <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Button({ children, onClick, variant = 'primary', size = 'md', disabled, icon: Icon, style }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600,
    borderRadius: 8, cursor: disabled ? 'not-allowed' : 'pointer', border: 'none',
    transition: 'all 0.15s', fontSize: 13, opacity: disabled ? 0.5 : 1,
    ...style,
  }
  const sizes = { sm: { padding: '6px 12px', fontSize: 12 }, md: { padding: '8px 16px' }, lg: { padding: '11px 20px', fontSize: 14 } }
  const variants = {
    primary: { background: 'var(--navy)', color: '#fff' },
    teal:    { background: 'var(--teal)', color: '#fff' },
    ghost:   { background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border)' },
    danger:  { background: '#EF4444', color: '#fff' },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...sizes[size], ...variants[variant] }}
    >
      {Icon && <Icon size={size === 'sm' ? 13 : 15} />}
      {children}
    </button>
  )
}

export function Input({ label, ...props }) {
  return (
    <div>
      {label && <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6, letterSpacing: '0.2px' }}>{label}</label>}
      <input
        {...props}
        style={{
          width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)',
          borderRadius: 8, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)',
          transition: 'border-color 0.15s', boxSizing: 'border-box',
          ...props.style,
        }}
        onFocus={e => { e.target.style.borderColor = 'var(--navy)'; e.target.style.boxShadow = '0 0 0 3px rgba(10,52,117,0.08)' }}
        onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none' }}
      />
    </div>
  )
}

export function Select({ label, children, ...props }) {
  return (
    <div>
      {label && <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>{label}</label>}
      <select
        {...props}
        style={{
          width: '100%', padding: '9px 12px', fontSize: 13, border: '1px solid var(--border)',
          borderRadius: 8, outline: 'none', background: 'var(--surface)', color: 'var(--text-primary)',
          cursor: 'pointer', boxSizing: 'border-box', ...props.style,
        }}
      >
        {children}
      </select>
    </div>
  )
}

export function Modal({ open, onClose, title, children, maxWidth = 480 }) {
  if (!open) return null
  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(7,14,28,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}
      onClick={onClose}
    >
      <div
        style={{ background: 'var(--surface)', borderRadius: 16, padding: 28, width: '100%', maxWidth, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)', animation: 'fadeIn 0.2s ease' }}
        onClick={e => e.stopPropagation()}
      >
        {title && <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.2px' }}>{title}</h3>}
        {children}
      </div>
    </div>
  )
}

export function Table({ headers, children, loading, emptyText = 'No data', colSpan }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
            {headers.map(h => (
              <th key={h} style={{ textAlign: 'left', padding: '11px 16px', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', whiteSpace: 'nowrap' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={colSpan || headers.length} style={{ padding: '40px 16px', textAlign: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 300, margin: '0 auto' }}>
                {[1,2,3].map(i => <Skeleton key={i} height={18} />)}
              </div>
            </td></tr>
          ) : children}
        </tbody>
      </table>
    </div>
  )
}

export function Pagination({ page, total, perPage, onPageChange }) {
  const pages = Math.ceil(total / perPage)
  const from = (page - 1) * perPage + 1
  const to = Math.min(page * perPage, total)

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid var(--border)' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
        Showing {total === 0 ? 0 : from}–{to} of {total}
      </span>
      <div style={{ display: 'flex', gap: 6 }}>
        <button
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: page === 1 ? 'not-allowed' : 'pointer', color: page === 1 ? 'var(--text-muted)' : 'var(--text-primary)', opacity: page === 1 ? 0.4 : 1 }}
        >
          Prev
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, cursor: page >= pages ? 'not-allowed' : 'pointer', color: page >= pages ? 'var(--text-muted)' : 'var(--text-primary)', opacity: page >= pages ? 0.4 : 1 }}
        >
          Next
        </button>
      </div>
    </div>
  )
}

export function StatCard({ label, value, icon: Icon, trend, color = '#0A3475', loading }) {
  return (
    <Card style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.3px', textTransform: 'uppercase' }}>{label}</span>
        <div style={{ width: 34, height: 34, borderRadius: 10, background: `${color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={color} />
        </div>
      </div>
      {loading ? <Skeleton height={32} width={80} /> : (
        <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-1px', lineHeight: 1 }}>
          {value ?? '—'}
        </div>
      )}
      {trend && <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{trend}</span>}
    </Card>
  )
}

export function FormRow({ children }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
}

export function Alert({ type = 'error', message }) {
  if (!message) return null
  const colors = {
    error:   { bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
    success: { bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
    info:    { bg: '#EFF6FF', color: '#2563EB', border: '#BFDBFE' },
  }
  const c = colors[type]
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, color: c.color, borderRadius: 8, padding: '10px 14px', fontSize: 12, fontWeight: 500 }}>
      {message}
    </div>
  )
}

export function EmptyRow({ colSpan, message = 'No records found' }) {
  return (
    <tr>
      <td colSpan={colSpan} style={{ padding: '48px 16px', textAlign: 'center' }}>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{message}</div>
      </td>
    </tr>
  )
}

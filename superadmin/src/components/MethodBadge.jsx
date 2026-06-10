// Keep for compatibility
export default function MethodBadge({ method }) {
  const colors = {
    GET:    { bg: '#ECFDF5', color: '#059669' },
    POST:   { bg: '#EFF6FF', color: '#2563EB' },
    PUT:    { bg: '#FFFBEB', color: '#D97706' },
    PATCH:  { bg: '#F5F3FF', color: '#7C3AED' },
    DELETE: { bg: '#FEF2F2', color: '#DC2626' },
  }
  const c = colors[method] || { bg: '#F1F5F9', color: '#475569' }
  return (
    <span style={{ display: 'inline-flex', padding: '2px 7px', borderRadius: 4, fontSize: 10, fontWeight: 800, background: c.bg, color: c.color, letterSpacing: '0.5px', fontFamily: 'monospace' }}>
      {method}
    </span>
  )
}

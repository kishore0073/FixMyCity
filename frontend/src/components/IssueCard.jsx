import StatusBadge from './StatusBadge';

const CAT_COLORS = {
  pothole:     { bg: '#fef2f2', text: '#b91c1c', border: '#fecaca', dot: '#ef4444' },
  garbage:     { bg: '#f0fdf4', text: '#15803d', border: '#bbf7d0', dot: '#22c55e' },
  streetlight: { bg: '#fefce8', text: '#b45309', border: '#fde68a', dot: '#eab308' },
  drainage:    { bg: '#eff6ff', text: '#1d4ed8', border: '#bfdbfe', dot: '#3b82f6' },
  water:       { bg: '#ecfeff', text: '#0e7490', border: '#a5f3fc', dot: '#06b6d4' },
  traffic:     { bg: '#fff7ed', text: '#c2410c', border: '#fed7aa', dot: '#f97316' },
  hazard:      { bg: '#fdf4ff', text: '#86198f', border: '#f0abfc', dot: '#d946ef' },
};

const PRIORITY_GRADIENT = {
  high:   'linear-gradient(90deg, #ef4444, #b91c1c)',
  medium: 'linear-gradient(90deg, #f97316, #f59e0b)',
  low:    'linear-gradient(90deg, #10b981, #059669)',
};

const PRIORITY_GLOW = {
  high:   'rgba(239,68,68,0.35)',
  medium: 'rgba(249,115,22,0.35)',
  low:    'rgba(16,185,129,0.35)',
};

const CATEGORY_ICONS = {
  pothole:'🕳️', garbage:'🗑️', streetlight:'💡',
  drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️',
};

export default function IssueCard({ issue, onClick }) {
  const cat   = CAT_COLORS[issue.category] || { bg:'#f8fafc', text:'#475569', border:'#e2e8f0', dot:'#94a3b8' };
  const grad  = PRIORITY_GRADIENT[issue.priority] || PRIORITY_GRADIENT.low;
  const glow  = PRIORITY_GLOW[issue.priority] || PRIORITY_GLOW.low;

  return (
    <div
      onClick={onClick}
      className={`animate-fade-in-up${onClick ? ' card-hover' : ''}`}
      style={{
        background: 'white',
        borderRadius: '1.25rem',
        overflow: 'hidden',
        border: '1px solid #f1f5f9',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s ease',
        cursor: onClick ? 'pointer' : 'default',
        position: 'relative',
      }}
    >
      {/* Priority gradient top bar */}
      <div style={{ height: '4px', background: grad, boxShadow: `0 2px 8px ${glow}` }} />

      {/* Thumbnail */}
      {issue.images?.length > 0 ? (
        <img
          src={issue.images[0]}
          alt={issue.title}
          style={{ width: '100%', height: '11rem', objectFit: 'cover' }}
        />
      ) : (
        <div style={{
          width: '100%', height: '11rem',
          background: `linear-gradient(135deg, ${cat.bg}, white)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '3.5rem',
        }}>
          {CATEGORY_ICONS[issue.category] || '📋'}
        </div>
      )}

      {/* Body */}
      <div style={{ padding: '1.125rem', display: 'flex', flexDirection: 'column', gap: '0.625rem', flex: 1 }}>

        {/* Category + Priority */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.25rem',
            background: cat.bg, color: cat.text,
            border: `1px solid ${cat.border}`,
            padding: '0.2rem 0.625rem',
            borderRadius: '9999px',
            fontSize: '0.7rem', fontWeight: 700, textTransform: 'capitalize',
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '9999px', background: cat.dot, display: 'inline-block' }} />
            {CATEGORY_ICONS[issue.category]} {issue.category}
          </span>
          <span style={{
            padding: '0.2rem 0.625rem',
            borderRadius: '9999px',
            fontSize: '0.7rem', fontWeight: 700, textTransform: 'capitalize',
            background: issue.priority === 'high' ? '#fef2f2'
              : issue.priority === 'medium' ? '#fff7ed' : '#f0fdf4',
            color: issue.priority === 'high' ? '#991b1b'
              : issue.priority === 'medium' ? '#9a3412' : '#166534',
          }}>
            {issue.priority === 'high' ? '🔴' : issue.priority === 'medium' ? '🟠' : '🟢'} {issue.priority}
          </span>
        </div>

        {/* Title */}
        <h3 style={{
          fontSize: '0.9375rem', fontWeight: 800,
          color: '#1e293b', lineHeight: 1.35,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          margin: 0,
        }}>
          {issue.title}
        </h3>

        {/* Status */}
        <StatusBadge status={issue.status} />

        {/* Location */}
        {issue.location?.address && (
          <p style={{
            fontSize: '0.72rem', color: '#64748b',
            display: 'flex', alignItems: 'center', gap: '0.25rem',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0,
          }}>
            📍 <span style={{ overflow:'hidden', textOverflow:'ellipsis' }}>{issue.location.address}</span>
          </p>
        )}

        {/* Footer */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderTop: '1px solid #f1f5f9', paddingTop: '0.625rem', marginTop: 'auto',
          fontSize: '0.72rem', color: '#94a3b8',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <span style={{
              width: '1.35rem', height: '1.35rem',
              borderRadius: '9999px',
              background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
              color: 'white', fontSize: '0.6rem', fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {issue.reportedBy?.name?.[0]?.toUpperCase() || '?'}
            </span>
            <span style={{ color: '#64748b', fontWeight: 600 }}>
              {issue.reportedBy?.name || 'Anonymous'}
            </span>
          </span>
          <span>{new Date(issue.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}</span>
        </div>

        {onClick && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-0.25rem' }}>
            <span style={{
              fontSize: '0.72rem', fontWeight: 800,
              background: 'linear-gradient(135deg, #f59e0b, #f97316)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              display: 'flex', alignItems: 'center', gap: '0.25rem',
            }}>
              View Details →
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

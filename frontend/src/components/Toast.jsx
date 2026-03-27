const CONFIG = {
  success: {
    bg:     'linear-gradient(135deg, #059669, #10b981)',
    glow:   'rgba(16,185,129,0.4)',
    icon:   '✓',
    iconBg: 'rgba(255,255,255,0.2)',
  },
  error: {
    bg:     'linear-gradient(135deg, #dc2626, #ef4444)',
    glow:   'rgba(239,68,68,0.4)',
    icon:   '✕',
    iconBg: 'rgba(255,255,255,0.2)',
  },
  info: {
    bg:     'linear-gradient(135deg, #4338ca, #6366f1)',
    glow:   'rgba(99,102,241,0.4)',
    icon:   'ℹ',
    iconBg: 'rgba(255,255,255,0.2)',
  },
  warning: {
    bg:     'linear-gradient(135deg, #d97706, #f59e0b)',
    glow:   'rgba(245,158,11,0.4)',
    icon:   '!',
    iconBg: 'rgba(255,255,255,0.2)',
  },
};

function Toast({ toast, onDismiss }) {
  const cfg = CONFIG[toast.type] || CONFIG.info;
  return (
    <div className="animate-fade-in-up" style={{
      display: 'flex', alignItems: 'center', gap: '0.75rem',
      padding: '0.875rem 1rem',
      borderRadius: '1rem',
      background: cfg.bg,
      boxShadow: `0 8px 24px ${cfg.glow}, 0 4px 12px rgba(0,0,0,0.15)`,
      color: 'white',
      fontSize: '0.875rem',
      fontWeight: 600,
      maxWidth: '360px',
      width: '100%',
      pointerEvents: 'auto',
      border: '1px solid rgba(255,255,255,0.2)',
    }}>
      <span style={{
        width: '2rem', height: '2rem',
        borderRadius: '9999px',
        background: 'rgba(255,255,255,0.2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.875rem', fontWeight: 900,
        flexShrink: 0,
      }}>
        {cfg.icon}
      </span>
      <span style={{ flex: 1, lineHeight: 1.4 }}>{toast.message}</span>
      <button
        onClick={onDismiss}
        style={{
          background: 'rgba(255,255,255,0.15)',
          border: '1px solid rgba(255,255,255,0.2)',
          color: 'rgba(255,255,255,0.8)',
          width: '1.5rem', height: '1.5rem',
          borderRadius: '9999px',
          cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.875rem', fontWeight: 900,
          flexShrink: 0,
          transition: 'all 0.2s',
        }}
        aria-label="Dismiss"
      >×</button>
    </div>
  );
}

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts?.length) return null;
  return (
    <div style={{
      position: 'fixed', bottom: '1.5rem', right: '1.5rem',
      zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: '0.625rem',
      pointerEvents: 'none',
      maxWidth: '360px', width: '100%',
      padding: '0 1rem 0 0',
    }}>
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

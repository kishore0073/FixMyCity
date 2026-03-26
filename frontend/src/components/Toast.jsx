const CONFIG = {
  success: { bg: 'bg-green-600',  icon: '✓', border: 'border-green-500' },
  error:   { bg: 'bg-red-600',    icon: '✕', border: 'border-red-500'   },
  info:    { bg: 'bg-brand-700',  icon: 'ℹ', border: 'border-brand-600' },
  warning: { bg: 'bg-amber-500',  icon: '!', border: 'border-amber-400'  },
};

function Toast({ toast, onDismiss }) {
  const cfg = CONFIG[toast.type] || CONFIG.info;
  return (
    <div
      className={`pointer-events-auto flex items-center gap-3 pl-4 pr-3 py-3
        rounded-xl shadow-xl border ${cfg.bg} ${cfg.border} text-white
        text-sm font-medium max-w-sm w-full animate-fade-in-up`}
    >
      <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center
        text-xs font-bold shrink-0">
        {cfg.icon}
      </span>
      <span className="flex-1 leading-snug">{toast.message}</span>
      <button
        onClick={onDismiss}
        className="text-white/60 hover:text-white transition-colors shrink-0 text-lg leading-none ml-1"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  );
}

/* Container rendered by ToastProvider */
export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts?.length) return null;
  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2.5 pointer-events-none
      max-w-sm w-full px-4 sm:px-0">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

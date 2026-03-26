const STATUS_CONFIG = {
  'Submitted':   { bg: 'bg-slate-100',  text: 'text-slate-600',  dot: 'bg-slate-400'   },
  'Verified':    { bg: 'bg-blue-100',   text: 'text-blue-700',   dot: 'bg-blue-500'    },
  'Assigned':    { bg: 'bg-purple-100', text: 'text-purple-700', dot: 'bg-purple-500'  },
  'In Progress': { bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500'  },
  'Resolved':    { bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500'   },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['Submitted'];
  return (
    <span className={`status-pill ${cfg.bg} ${cfg.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} shrink-0`} />
      {status}
    </span>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIssues } from '../redux/slices/issueSlice';
import api from '../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

// ─── Constants ────────────────────────────────────────────────────────────────
const STATUSES    = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'];
const DEPARTMENTS = ['Sanitation', 'Public Works', 'Electricity', 'Water Supply', 'Traffic', 'Roads'];
const CATEGORIES  = ['pothole', 'garbage', 'streetlight', 'drainage', 'water', 'traffic', 'hazard'];

const CATEGORY_ICONS = {
  pothole:'🕳️', garbage:'🗑️', streetlight:'💡',
  drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️',
};

const STATUS_BADGE = {
  'Submitted':   'bg-slate-100 text-slate-600',
  'Verified':    'bg-blue-100 text-blue-700',
  'Assigned':    'bg-purple-100 text-purple-700',
  'In Progress': 'bg-orange-100 text-orange-700',
  'Resolved':    'bg-green-100 text-green-700',
};

const PRIORITY_BADGE = {
  high:   'bg-red-100 text-red-700',
  medium: 'bg-accent-100 text-accent-700',
  low:    'bg-green-100 text-green-700',
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, iconBg, valueClr }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${iconBg}`}>
        {icon}
      </div>
      <div>
        <p className={`text-3xl font-extrabold leading-none ${valueClr}`}>{value}</p>
        <p className="text-sm text-slate-500 mt-0.5 font-medium">{label}</p>
      </div>
    </div>
  );
}

// ─── Skeleton row ─────────────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-slate-50">
      {[8, 40, 20, 16, 24, 20, 16, 12, 32].map((w, i) => (
        <td key={i} className="px-4 py-4">
          <div className={`skeleton h-4 rounded w-${w}`} style={{ width: `${w * 4}px` }} />
        </td>
      ))}
    </tr>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { issues: reduxIssues, loading: reduxLoading } = useSelector((s) => s.issues);

  const [issues,   setIssues]   = useState([]);
  const [updating, setUpdating] = useState(new Set());
  const [flash,    setFlash]    = useState({});
  const [sort,     setSort]     = useState({ key: 'createdAt', dir: 'desc' });
  const [filters,  setFilters]  = useState({ category: '', status: '', department: '' });

  useEffect(() => { dispatch(fetchIssues({ limit: 200 })); }, [dispatch]);
  useEffect(() => { setIssues(reduxIssues); }, [reduxIssues]);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const total      = issues.length;
  const resolved   = issues.filter((i) => i.status === 'Resolved').length;
  const inProgress = issues.filter((i) => i.status === 'In Progress').length;
  const pending    = issues.filter((i) => ['Submitted','Verified','Assigned'].includes(i.status)).length;

  // ── Filter ─────────────────────────────────────────────────────────────────
  const filtered = issues.filter((issue) => {
    if (filters.category   && issue.category          !== filters.category) return false;
    if (filters.status     && issue.status            !== filters.status)   return false;
    if (filters.department && !(issue.assignedDepartment || '')
          .toLowerCase().includes(filters.department.toLowerCase()))        return false;
    return true;
  });

  // ── Sort ───────────────────────────────────────────────────────────────────
  const sorted = [...filtered].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key];
    if (sort.dir === 'asc') return av > bv ? 1 : -1;
    return av < bv ? 1 : -1;
  });

  const toggleSort = (key) => {
    setSort(s => s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' });
  };

  const sortIcon = (key) => {
    if (sort.key !== key) return <span className="text-slate-300 ml-1">↕</span>;
    return <span className="text-accent-500 ml-1">{sort.dir === 'asc' ? '↑' : '↓'}</span>;
  };

  // ── PATCH handler ──────────────────────────────────────────────────────────
  const handleAction = useCallback(async (issueId, field, value) => {
    if (!value) return;
    setIssues((prev) => prev.map((i) => i._id === issueId ? { ...i, [field]: value } : i));
    setUpdating((prev) => new Set(prev).add(issueId));
    try {
      const payload = field === 'status' ? { status: value } : { assignedDepartment: value };
      await api.patch(`/issues/${issueId}`, payload);
      setFlash((prev) => ({ ...prev, [issueId]: 'success' }));
      setTimeout(() => setFlash((prev) => { const n = { ...prev }; delete n[issueId]; return n; }), 1500);
    } catch (err) {
      setIssues(reduxIssues);
      setFlash((prev) => ({ ...prev, [issueId]: 'error' }));
      setTimeout(() => setFlash((prev) => { const n = { ...prev }; delete n[issueId]; return n; }), 2000);
    } finally {
      setUpdating((prev) => { const n = new Set(prev); n.delete(issueId); return n; });
    }
  }, [reduxIssues]);

  const clearFilters = () => setFilters({ category: '', status: '', department: '' });
  const hasFilters   = filters.category || filters.status || filters.department;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">

        {/* ── Page Header ─────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-brand-900">🛡️ Admin Dashboard</h1>
            <p className="text-slate-500 text-sm mt-1">Monitor and resolve civic issues across the city</p>
          </div>
          <div className="hidden sm:flex items-center gap-2 bg-brand-700 text-white text-xs font-semibold
            px-4 py-2 rounded-xl">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Live Dashboard
          </div>
        </div>

        {/* ── Stats Row ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
          <StatCard label="Total Issues"  value={total}      icon="📋" iconBg="bg-brand-50"  valueClr="text-brand-700" />
          <StatCard label="Resolved"      value={resolved}   icon="✅" iconBg="bg-green-50"  valueClr="text-green-600" />
          <StatCard label="Pending"       value={pending}    icon="🕐" iconBg="bg-accent-50" valueClr="text-accent-600" />
          <StatCard label="In Progress"   value={inProgress} icon="🔄" iconBg="bg-purple-50" valueClr="text-purple-600" />
        </div>

        {/* ── Chart ───────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5 mb-5">
          <p className="section-title">Issues by Category</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={CATEGORIES.map((cat) => ({
                name: cat.charAt(0).toUpperCase() + cat.slice(1),
                count: issues.filter((i) => i.category === cat).length,
              }))}
              margin={{ top: 4, right: 16, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
              <Tooltip
                contentStyle={{ borderRadius: '0.75rem', border: '1px solid #e2e8f0', fontSize: '12px' }}
                cursor={{ fill: '#fff7ed' }}
              />
              <Bar dataKey="count" fill="#f97316" radius={[5,5,0,0]} maxBarSize={48}
                label={{ position: 'top', fontSize: 10, fill: '#94a3b8' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ── Filter Bar ──────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-card px-5 py-4 mb-5
          flex flex-wrap gap-3 items-center">
          <span className="text-sm font-bold text-slate-500 shrink-0">Filter:</span>

          <select value={filters.category}
            onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            className="input-field !w-auto text-sm">
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="capitalize">{CATEGORY_ICONS[c]} {c}</option>
            ))}
          </select>

          <select value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            className="input-field !w-auto text-sm">
            <option value="">All Statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>

          <input type="text" placeholder="Search department…"
            value={filters.department}
            onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
            className="input-field !w-44 text-sm" />

          {hasFilters && (
            <button onClick={clearFilters}
              className="text-xs font-semibold text-accent-600 hover:underline">✕ Clear</button>
          )}

          <span className="ml-auto text-xs text-slate-400 font-medium">
            {sorted.length} of {total} issues
          </span>
        </div>

        {/* ── Table ───────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-card overflow-hidden">
          {reduxLoading ? (
            <table className="w-full">
              <tbody>{[...Array(6)].map((_, i) => <SkeletonRow key={i} />)}</tbody>
            </table>
          ) : sorted.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">🔍</div>
              <p className="text-slate-500 font-semibold">No issues match your filters</p>
              {hasFilters && (
                <button onClick={clearFilters} className="mt-3 text-sm text-accent-600 hover:underline">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200">
                  <tr>
                    {[
                      { label: '#',           key: null },
                      { label: 'Title',       key: 'title' },
                      { label: 'Category',    key: 'category' },
                      { label: 'Priority',    key: 'priority' },
                      { label: 'Status',      key: 'status' },
                      { label: 'Reported By', key: null },
                      { label: 'Date',        key: 'createdAt' },
                      { label: 'Age',         key: 'createdAt' },
                      { label: 'Actions',     key: null },
                    ].map(({ label, key }) => (
                      <th key={label}
                        className={key ? 'th' : 'th-plain'}
                        onClick={key ? () => toggleSort(key) : undefined}>
                        {label}{key && sortIcon(key)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((issue, idx) => {
                    const isUpdating = updating.has(issue._id);
                    const flashState = flash[issue._id];
                    const rowCls =
                      flashState === 'success' ? 'bg-green-50'
                      : flashState === 'error' ? 'bg-red-50'
                      : idx % 2 === 0 ? 'bg-white hover:bg-slate-50/80' : 'bg-slate-50/40 hover:bg-slate-50';

                    const days = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);
                    const ageCls = days <= 3 ? 'text-green-600' : days <= 7 ? 'text-yellow-600' : 'text-red-500';

                    return (
                      <tr key={issue._id} className={`border-b border-slate-50 transition-colors duration-300 ${rowCls}`}>

                        {/* # */}
                        <td className="px-4 py-3.5 text-xs text-slate-400 font-mono">{idx + 1}</td>

                        {/* Title */}
                        <td className="px-4 py-3.5 max-w-[180px]">
                          <p className="font-semibold text-brand-900 truncate text-sm" title={issue.title}>
                            {issue.title}
                          </p>
                          {issue.location?.address && (
                            <p className="text-xs text-slate-400 truncate">{issue.location.address}</p>
                          )}
                        </td>

                        {/* Category */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="text-xs bg-brand-50 text-brand-700 border border-brand-100
                            px-2.5 py-1 rounded-full capitalize font-semibold">
                            {CATEGORY_ICONS[issue.category]} {issue.category}
                          </span>
                        </td>

                        {/* Priority */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full capitalize ${PRIORITY_BADGE[issue.priority] || ''}`}>
                            {issue.priority}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_BADGE[issue.status] || ''}`}>
                            {issue.status}
                          </span>
                        </td>

                        {/* Reporter */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 rounded-full bg-brand-700 flex items-center justify-center
                              text-white text-[10px] font-bold shrink-0">
                              {issue.reportedBy?.name?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span className="text-xs text-slate-700 truncate max-w-[80px]" title={issue.reportedBy?.name}>
                              {issue.reportedBy?.name || '—'}
                            </span>
                          </div>
                        </td>

                        {/* Date */}
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-slate-400">
                          {new Date(issue.createdAt).toLocaleDateString('en-IN',
                            { day: 'numeric', month: 'short', year: '2-digit' })}
                        </td>

                        {/* Age */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`text-xs font-bold ${ageCls}`}>{days}d</span>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {isUpdating ? (
                            <div className="flex items-center gap-1.5">
                              <svg className="animate-spin h-3.5 w-3.5 text-brand-600" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                              </svg>
                              <span className="text-xs text-slate-400">Saving…</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <select value={issue.status}
                                onChange={(e) => handleAction(issue._id, 'status', e.target.value)}
                                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5
                                  bg-white text-slate-700 focus:outline-none focus:ring-1
                                  focus:ring-brand-400 cursor-pointer hover:border-brand-300 transition"
                                title="Update Status">
                                <option value="" disabled>Status</option>
                                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                              </select>

                              <select value={issue.assignedDepartment || ''}
                                onChange={(e) => handleAction(issue._id, 'assignedDepartment', e.target.value)}
                                className="text-xs border border-slate-200 rounded-lg px-2 py-1.5
                                  bg-white text-slate-700 focus:outline-none focus:ring-1
                                  focus:ring-brand-400 cursor-pointer hover:border-brand-300 transition"
                                title="Assign Department">
                                <option value="">Assign Dept</option>
                                {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                              </select>

                              {flashState === 'success' && <span className="text-green-500 text-base">✓</span>}
                              {flashState === 'error'   && <span className="text-red-500 text-base" title="Failed">✕</span>}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-5">
          All changes are optimistic and saved to the database in real time.
        </p>
      </div>
    </div>
  );
}

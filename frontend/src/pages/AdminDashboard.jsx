import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIssues } from '../redux/slices/issueSlice';
import api from '../utils/api';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const STATUSES     = ['Submitted','Verified','Assigned','In Progress','Resolved'];
const DEPARTMENTS  = ['Sanitation','Public Works','Electricity','Water Supply','Traffic','Roads'];
const CATEGORIES   = ['pothole','garbage','streetlight','drainage','water','traffic','hazard'];
const CATEGORY_ICONS = { pothole:'🕳️', garbage:'🗑️', streetlight:'💡', drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️' };

const CAT_COLORS   = ['#ef4444','#22c55e','#eab308','#3b82f6','#06b6d4','#f97316','#d946ef'];

const STATUS_CFG = {
  'Submitted':   { bg:'#f1f5f9', text:'#475569', dot:'#94a3b8' },
  'Verified':    { bg:'#eff6ff', text:'#1d4ed8', dot:'#3b82f6' },
  'Assigned':    { bg:'#f5f3ff', text:'#6d28d9', dot:'#7c3aed' },
  'In Progress': { bg:'#fff7ed', text:'#c2410c', dot:'#f97316' },
  'Resolved':    { bg:'#f0fdf4', text:'#15803d', dot:'#22c55e' },
};

const PRIORITY_CFG = {
  high:   { bg:'#fef2f2', text:'#dc2626' },
  medium: { bg:'#fff7ed', text:'#c2410c' },
  low:    { bg:'#f0fdf4', text:'#15803d' },
};

const STAT_CARDS = [
  { key:'total',      label:'Total Issues',  icon:'📊', grad:'linear-gradient(135deg,#6366f1,#7c3aed)', glow:'rgba(99,102,241,0.35)',  darkText:'#4338ca' },
  { key:'resolved',   label:'Resolved',      icon:'✅', grad:'linear-gradient(135deg,#10b981,#059669)', glow:'rgba(16,185,129,0.35)',  darkText:'#047857' },
  { key:'pending',    label:'Pending',       icon:'🕐', grad:'linear-gradient(135deg,#f59e0b,#f97316)', glow:'rgba(245,158,11,0.35)',  darkText:'#b45309' },
  { key:'inProgress', label:'In Progress',   icon:'🔄', grad:'linear-gradient(135deg,#7c3aed,#a855f7)', glow:'rgba(124,58,237,0.35)',  darkText:'#6d28d9' },
];

function StatCard({ label, value, icon, grad, glow, darkText }) {
  return (
    <div className="animate-fade-in-up" style={{
      background:'white', borderRadius:'1.25rem',
      border:'1px solid #f1f5f9',
      boxShadow:`0 4px 16px ${glow}, 0 2px 6px rgba(0,0,0,0.04)`,
      padding:'1.25rem', display:'flex', alignItems:'center', gap:'1rem',
      transition:'all 0.3s ease',
    }}>
      <div style={{
        width:'3.5rem', height:'3.5rem', borderRadius:'1rem',
        background: grad, display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:'1.5rem', flexShrink:0,
        boxShadow:`0 4px 12px ${glow}`,
      }}>{icon}</div>
      <div>
        <p style={{ fontSize:'2rem', fontWeight:900, color:darkText, lineHeight:1, margin:0 }}>{value}</p>
        <p style={{ fontSize:'0.8rem', color:'#64748b', fontWeight:600, margin:0, marginTop:'0.125rem' }}>{label}</p>
      </div>
    </div>
  );
}

function SkeletonRow() {
  return (
    <tr style={{ borderBottom:'1px solid #f1f5f9' }}>
      {[32,160,80,60,80,80,60,32,120].map((w, i) => (
        <td key={i} style={{ padding:'1rem' }}>
          <div className="skeleton" style={{ height:'0.875rem', width:w, borderRadius:'0.25rem' }} />
        </td>
      ))}
    </tr>
  );
}

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { issues: reduxIssues, loading: reduxLoading } = useSelector((s) => s.issues);

  const [issues,   setIssues]   = useState([]);
  const [updating, setUpdating] = useState(new Set());
  const [flash,    setFlash]    = useState({});
  const [sort,     setSort]     = useState({ key:'createdAt', dir:'desc' });
  const [filters,  setFilters]  = useState({ category:'', status:'', department:'' });

  useEffect(() => { dispatch(fetchIssues({ limit:200 })); }, [dispatch]);
  useEffect(() => { setIssues(reduxIssues); }, [reduxIssues]);

  const total      = issues.length;
  const resolved   = issues.filter(i => i.status === 'Resolved').length;
  const inProgress = issues.filter(i => i.status === 'In Progress').length;
  const pending    = issues.filter(i => ['Submitted','Verified','Assigned'].includes(i.status)).length;

  const statValues  = { total, resolved, pending, inProgress };

  const filtered = issues.filter(issue => {
    if (filters.category   && issue.category !== filters.category) return false;
    if (filters.status     && issue.status   !== filters.status)   return false;
    if (filters.department && !(issue.assignedDepartment||'').toLowerCase().includes(filters.department.toLowerCase())) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sort.key], bv = b[sort.key];
    if (sort.dir === 'asc') return av > bv ? 1 : -1;
    return av < bv ? 1 : -1;
  });

  const toggleSort = (key) => setSort(s => s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir:'asc' });
  const sortIcon   = (key) => sort.key !== key ? <span style={{ color:'#cbd5e1', marginLeft:'0.25rem' }}>↕</span>
    : <span style={{ color:'#6366f1', marginLeft:'0.25rem' }}>{sort.dir === 'asc' ? '↑' : '↓'}</span>;

  const handleAction = useCallback(async (issueId, field, value) => {
    if (!value) return;
    setIssues(prev => prev.map(i => i._id === issueId ? { ...i, [field]: value } : i));
    setUpdating(prev => new Set(prev).add(issueId));
    try {
      const payload = field === 'status' ? { status: value } : { assignedDepartment: value };
      await api.patch(`/issues/${issueId}`, payload);
      setFlash(prev => ({ ...prev, [issueId]:'success' }));
      setTimeout(() => setFlash(prev => { const n={...prev}; delete n[issueId]; return n; }), 1500);
    } catch {
      setIssues(reduxIssues);
      setFlash(prev => ({ ...prev, [issueId]:'error' }));
      setTimeout(() => setFlash(prev => { const n={...prev}; delete n[issueId]; return n; }), 2000);
    } finally {
      setUpdating(prev => { const n=new Set(prev); n.delete(issueId); return n; });
    }
  }, [reduxIssues]);

  const clearFilters  = () => setFilters({ category:'', status:'', department:'' });
  const hasFilters    = filters.category || filters.status || filters.department;

  const chartData = CATEGORIES.map((cat, i) => ({
    name: cat.charAt(0).toUpperCase() + cat.slice(1),
    count: issues.filter(i => i.category === cat).length,
    fill: CAT_COLORS[i],
  }));

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', fontFamily:"'Inter',sans-serif" }}>

      {/* ── GRADIENT HEADER ────────────────────────────────────────────────── */}
      <div className="hero-gradient" style={{ padding:'2rem 1.5rem 4.5rem', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, opacity:0.05,
          backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)',
          backgroundSize:'28px 28px',
        }} />
        <div style={{ maxWidth:'88rem', margin:'0 auto', position:'relative', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
          <div>
            <h1 style={{ fontSize:'1.875rem', fontWeight:900, color:'white', margin:0, textShadow:'0 2px 12px rgba(0,0,0,0.2)' }}>
              🛡️ Admin Dashboard
            </h1>
            <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.875rem', margin:'0.25rem 0 0' }}>
              Monitor and resolve civic issues across the city
            </p>
          </div>
          <div style={{
            display:'flex', alignItems:'center', gap:'0.5rem',
            background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.25)',
            padding:'0.5rem 1rem', borderRadius:'2rem',
            color:'white', fontSize:'0.8rem', fontWeight:700,
          }}>
            <span style={{ width:'8px', height:'8px', background:'#4ade80', borderRadius:'9999px', animation:'pulseGlow 2s infinite' }} />
            Live Dashboard
          </div>
        </div>
      </div>

      <div style={{ maxWidth:'88rem', margin:'-2.5rem auto 0', padding:'0 1.5rem 4rem' }}>

        {/* ── STAT CARDS ─────────────────────────────────────────────────────── */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
          {STAT_CARDS.map(({ key, label, icon, grad, glow, darkText }) => (
            <StatCard key={key} label={label} value={statValues[key]} icon={icon} grad={grad} glow={glow} darkText={darkText} />
          ))}
        </div>

        {/* ── CHART ──────────────────────────────────────────────────────────── */}
        <div style={{
          background:'white', borderRadius:'1.25rem', border:'1px solid #f1f5f9',
          boxShadow:'0 2px 12px rgba(0,0,0,0.06)', padding:'1.5rem', marginBottom:'1.25rem',
        }}>
          <p style={{ fontSize:'0.7rem', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'1rem' }}>
            Issues by Category
          </p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData} margin={{ top:4, right:16, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize:11, fill:'#64748b', fontWeight:600 }} />
              <YAxis allowDecimals={false} tick={{ fontSize:11, fill:'#64748b' }} />
              <Tooltip
                contentStyle={{ borderRadius:'0.875rem', border:'1px solid #e2e8f0', fontSize:'12px', fontWeight:600 }}
                cursor={{ fill:'#f8fafc' }}
              />
              <Bar dataKey="count" radius={[6,6,0,0]} maxBarSize={48}
                label={{ position:'top', fontSize:10, fill:'#94a3b8', fontWeight:700 }}>
                {chartData.map((entry, index) => <Cell key={index} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* ── FILTER BAR ─────────────────────────────────────────────────────── */}
        <div style={{
          background:'white', borderRadius:'1.25rem', border:'1px solid #f1f5f9',
          boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
          padding:'1rem 1.25rem', marginBottom:'1.25rem',
          display:'flex', flexWrap:'wrap', gap:'0.75rem', alignItems:'center',
        }}>
          <span style={{ fontSize:'0.75rem', fontWeight:800, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.05em' }}>
            Filter:
          </span>
          <select value={filters.category}
            onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
            className="input-field" style={{ width:'auto', padding:'0.5rem 0.875rem', fontSize:'0.8rem' }}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c} style={{ textTransform:'capitalize' }}>{CATEGORY_ICONS[c]} {c}</option>)}
          </select>
          <select value={filters.status}
            onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
            className="input-field" style={{ width:'auto', padding:'0.5rem 0.875rem', fontSize:'0.8rem' }}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="text" placeholder="Search department…"
            value={filters.department}
            onChange={e => setFilters(f => ({ ...f, department: e.target.value }))}
            className="input-field" style={{ width:'11rem', padding:'0.5rem 0.875rem', fontSize:'0.8rem' }} />
          {hasFilters && (
            <button onClick={clearFilters} style={{
              fontSize:'0.75rem', fontWeight:700, color:'#ef4444',
              background:'#fef2f2', border:'1px solid #fecaca',
              padding:'0.375rem 0.75rem', borderRadius:'9999px', cursor:'pointer',
            }}>✕ Clear</button>
          )}
          <span style={{ marginLeft:'auto', fontSize:'0.75rem', color:'#94a3b8', fontWeight:600 }}>
            {sorted.length} of {total} issues
          </span>
        </div>

        {/* ── TABLE ──────────────────────────────────────────────────────────── */}
        <div style={{
          background:'white', borderRadius:'1.25rem', border:'1px solid #f1f5f9',
          boxShadow:'0 2px 12px rgba(0,0,0,0.06)', overflow:'hidden',
        }}>
          {reduxLoading ? (
            <table style={{ width:'100%' }}>
              <tbody>{[...Array(6)].map((_, i) => <SkeletonRow key={i} />)}</tbody>
            </table>
          ) : sorted.length === 0 ? (
            <div style={{ textAlign:'center', padding:'4rem' }}>
              <div style={{ fontSize:'3.5rem', marginBottom:'0.75rem' }}>🔍</div>
              <p style={{ color:'#475569', fontWeight:700 }}>No issues match your filters</p>
              {hasFilters && (
                <button onClick={clearFilters} style={{
                  marginTop:'0.75rem', fontSize:'0.875rem', color:'#6366f1',
                  background:'none', border:'none', cursor:'pointer', fontWeight:700,
                }}>Clear filters</button>
              )}
            </div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', fontSize:'0.8125rem', borderCollapse:'collapse' }}>
                <thead style={{ background:'linear-gradient(135deg,#f8fafc,#f1f5f9)', borderBottom:'2px solid #e2e8f0' }}>
                  <tr>
                    {[
                      { label:'#',           key:null },
                      { label:'Title',       key:'title' },
                      { label:'Category',    key:'category' },
                      { label:'Priority',    key:'priority' },
                      { label:'Status',      key:'status' },
                      { label:'Reported By', key:null },
                      { label:'Date',        key:'createdAt' },
                      { label:'Age',         key:'createdAt' },
                      { label:'Actions',     key:null },
                    ].map(({ label, key }) => (
                      <th key={label} className={key ? 'th' : 'th-plain'}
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
                    const rowBg = flashState === 'success' ? '#f0fdf4'
                      : flashState === 'error' ? '#fef2f2'
                      : idx % 2 === 0 ? 'white' : '#fafafa';

                    const days   = Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000);
                    const ageClr = days <= 3 ? '#10b981' : days <= 7 ? '#f59e0b' : '#ef4444';

                    const sc = STATUS_CFG[issue.status] || STATUS_CFG['Submitted'];
                    const pc = PRIORITY_CFG[issue.priority] || PRIORITY_CFG.low;

                    return (
                      <tr key={issue._id} style={{
                        borderBottom:'1px solid #f1f5f9',
                        background: rowBg,
                        transition:'background 0.3s ease',
                      }}>
                        <td style={{ padding:'0.875rem 1rem', fontSize:'0.7rem', color:'#94a3b8', fontWeight:700, fontFamily:'monospace' }}>
                          {idx + 1}
                        </td>
                        <td style={{ padding:'0.875rem 1rem', maxWidth:'180px' }}>
                          <p style={{ fontWeight:700, color:'#1e293b', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', margin:0 }} title={issue.title}>
                            {issue.title}
                          </p>
                          {issue.location?.address && (
                            <p style={{ fontSize:'0.7rem', color:'#94a3b8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', margin:0 }}>
                              {issue.location.address}
                            </p>
                          )}
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap' }}>
                          <span style={{
                            display:'inline-flex', alignItems:'center', gap:'0.25rem',
                            background:'#f5f3ff', color:'#6d28d9',
                            border:'1px solid #ddd6fe',
                            padding:'0.25rem 0.625rem', borderRadius:'9999px',
                            fontSize:'0.7rem', fontWeight:700, textTransform:'capitalize',
                          }}>
                            {CATEGORY_ICONS[issue.category]} {issue.category}
                          </span>
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap' }}>
                          <span style={{
                            background: pc.bg, color: pc.text,
                            padding:'0.25rem 0.625rem', borderRadius:'9999px',
                            fontSize:'0.7rem', fontWeight:700, textTransform:'capitalize',
                          }}>
                            {issue.priority === 'high' ? '🔴' : issue.priority === 'medium' ? '🟠' : '🟢'} {issue.priority}
                          </span>
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap' }}>
                          <span style={{
                            display:'inline-flex', alignItems:'center', gap:'0.25rem',
                            background: sc.bg, color: sc.text,
                            padding:'0.25rem 0.625rem', borderRadius:'9999px',
                            fontSize:'0.7rem', fontWeight:700,
                          }}>
                            <span style={{ width:'6px', height:'6px', borderRadius:'9999px', background: sc.dot }} />
                            {issue.status}
                          </span>
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap' }}>
                          <div style={{ display:'flex', alignItems:'center', gap:'0.375rem' }}>
                            <div style={{
                              width:'1.5rem', height:'1.5rem', borderRadius:'9999px',
                              background:'linear-gradient(135deg,#6366f1,#7c3aed)',
                              color:'white', fontSize:'0.6rem', fontWeight:800,
                              display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                            }}>
                              {issue.reportedBy?.name?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span style={{ fontSize:'0.75rem', color:'#475569', fontWeight:600, maxWidth:'80px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                              {issue.reportedBy?.name || '—'}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap', fontSize:'0.75rem', color:'#64748b' }}>
                          {new Date(issue.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'2-digit' })}
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap' }}>
                          <span style={{ fontSize:'0.75rem', fontWeight:800, color:ageClr }}>{days}d</span>
                        </td>
                        <td style={{ padding:'0.875rem 1rem', whiteSpace:'nowrap' }}>
                          {isUpdating ? (
                            <div style={{ display:'flex', alignItems:'center', gap:'0.375rem' }}>
                              <svg className="animate-spin" style={{ width:'0.875rem', height:'0.875rem', color:'#6366f1' }} viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                              </svg>
                              <span style={{ fontSize:'0.75rem', color:'#94a3b8' }}>Saving…</span>
                            </div>
                          ) : (
                            <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                              <select value={issue.status}
                                onChange={e => handleAction(issue._id, 'status', e.target.value)}
                                style={{
                                  fontSize:'0.72rem', border:'1.5px solid #e2e8f0',
                                  borderRadius:'0.5rem', padding:'0.25rem 0.5rem',
                                  color:'#475569', cursor:'pointer', outline:'none',
                                  background:'white', fontWeight:600,
                                }}>
                                <option value="" disabled>Status</option>
                                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                              </select>
                              <select value={issue.assignedDepartment || ''}
                                onChange={e => handleAction(issue._id, 'assignedDepartment', e.target.value)}
                                style={{
                                  fontSize:'0.72rem', border:'1.5px solid #e2e8f0',
                                  borderRadius:'0.5rem', padding:'0.25rem 0.5rem',
                                  color:'#475569', cursor:'pointer', outline:'none',
                                  background:'white', fontWeight:600,
                                }}>
                                <option value="">Assign Dept</option>
                                {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                              </select>
                              {flashState === 'success' && <span style={{ color:'#22c55e', fontSize:'1rem', fontWeight:900 }}>✓</span>}
                              {flashState === 'error'   && <span style={{ color:'#ef4444', fontSize:'1rem', fontWeight:900 }} title="Failed">✕</span>}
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

        <p style={{ textAlign:'center', fontSize:'0.75rem', color:'#94a3b8', marginTop:'1.25rem' }}>
          All changes are optimistic and saved to the database in real time.
        </p>
      </div>
    </div>
  );
}

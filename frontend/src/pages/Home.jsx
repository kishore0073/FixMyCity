import { useEffect, useState, lazy, Suspense } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { fetchIssues } from '../redux/slices/issueSlice';
import IssueCard from '../components/IssueCard';
import Spinner from '../components/Spinner';

const MapView = lazy(() => import('../components/MapView'));

const CATEGORIES = ['', 'pothole', 'garbage', 'streetlight', 'drainage', 'water', 'traffic', 'hazard'];
const STATUSES   = ['', 'Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'];
const PRIORITIES = ['', 'low', 'medium', 'high'];

const CAT_CONFIG = [
  { value: '',             label: 'All',         icon: '🗂️',  color: '#6366f1', bg: '#eef2ff' },
  { value: 'pothole',      label: 'Pothole',     icon: '🕳️',  color: '#dc2626', bg: '#fef2f2' },
  { value: 'garbage',      label: 'Garbage',     icon: '🗑️',  color: '#16a34a', bg: '#f0fdf4' },
  { value: 'streetlight',  label: 'Streetlight', icon: '💡',  color: '#b45309', bg: '#fefce8' },
  { value: 'drainage',     label: 'Drainage',    icon: '🌊',  color: '#1d4ed8', bg: '#eff6ff' },
  { value: 'water',        label: 'Water',       icon: '💧',  color: '#0e7490', bg: '#ecfeff' },
  { value: 'traffic',      label: 'Traffic',     icon: '🚦',  color: '#c2410c', bg: '#fff7ed' },
  { value: 'hazard',       label: 'Hazard',      icon: '⚠️',  color: '#86198f', bg: '#fdf4ff' },
];

const STATS_CONFIG = [
  { label: 'Total Issues',  keyFn: (p) => p.total,                       icon: '📊', grad: 'linear-gradient(135deg,#6366f1,#7c3aed)', glow: 'rgba(99,102,241,0.3)' },
  { label: 'Resolved',      keyFn: (_, iss) => iss.filter(i => i.status === 'Resolved').length,    icon: '✅', grad: 'linear-gradient(135deg,#10b981,#059669)', glow: 'rgba(16,185,129,0.3)' },
  { label: 'In Progress',   keyFn: (_, iss) => iss.filter(i => i.status === 'In Progress').length, icon: '🔄', grad: 'linear-gradient(135deg,#f59e0b,#f97316)', glow: 'rgba(245,158,11,0.3)' },
];

function SkeletonCard() {
  return (
    <div style={{ background:'white', borderRadius:'1.25rem', overflow:'hidden', border:'1px solid #f1f5f9', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
      <div className="skeleton" style={{ width:'100%', height:'11rem' }} />
      <div style={{ padding:'1.125rem', display:'flex', flexDirection:'column', gap:'0.625rem' }}>
        <div style={{ display:'flex', gap:'0.5rem' }}>
          <div className="skeleton" style={{ height:'1.25rem', width:'5rem', borderRadius:'9999px' }} />
          <div className="skeleton" style={{ height:'1.25rem', width:'3.5rem', borderRadius:'9999px' }} />
        </div>
        <div className="skeleton" style={{ height:'1rem', width:'80%' }} />
        <div className="skeleton" style={{ height:'1rem', width:'60%' }} />
        <div className="skeleton" style={{ height:'0.75rem', width:'40%', borderRadius:'9999px' }} />
      </div>
    </div>
  );
}

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { issues, loading, error, pagination } = useSelector((s) => s.issues);
  const { isAuthenticated } = useSelector((s) => s.auth);

  const [filters,  setFilters]  = useState({ category: '', status: '', priority: '', page: 1 });
  const [viewMode, setViewMode] = useState('card');

  useEffect(() => {
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.status)   params.status   = filters.status;
    if (filters.priority) params.priority  = filters.priority;
    params.page = filters.page;
    dispatch(fetchIssues(params));
  }, [filters, dispatch]);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  const scrollToIssues = () => document.getElementById('issues-section')?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', display:'flex', flexDirection:'column' }}>

      {/* ── HERO ─────────────────────────────────────────────────────────────── */}
      <section className="hero-gradient" style={{ position:'relative', overflow:'hidden', color:'white' }}>
        {/* Dot pattern overlay */}
        <div style={{
          position:'absolute', inset:0, opacity:0.07,
          backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)',
          backgroundSize:'28px 28px',
        }} />
        {/* Floating blobs */}
        <div className="animate-float" style={{
          position:'absolute', top:'-5rem', right:'-5rem',
          width:'22rem', height:'22rem', borderRadius:'9999px',
          background:'rgba(255,255,255,0.06)',
          filter:'blur(40px)',
        }} />
        <div className="animate-float delay-300" style={{
          position:'absolute', bottom:'-4rem', left:'-4rem',
          width:'18rem', height:'18rem', borderRadius:'9999px',
          background:'rgba(255,255,255,0.05)',
          filter:'blur(40px)',
        }} />

        <div style={{ position:'relative', maxWidth:'64rem', margin:'0 auto', padding:'5rem 1.5rem 4rem', textAlign:'center' }}>
          {/* Badge */}
          <div className="animate-fade-in glass" style={{
            display:'inline-flex', alignItems:'center', gap:'0.5rem',
            padding:'0.375rem 1rem', borderRadius:'9999px',
            fontSize:'0.75rem', fontWeight:700, color:'rgba(255,255,255,0.9)',
            marginBottom:'1.5rem',
          }}>
            🏙️ Civic Issue Portal — Government of Jharkhand
          </div>

          {/* Headline */}
          <h1 className="animate-fade-in-up" style={{
            fontSize:'clamp(2.5rem, 6vw, 4rem)',
            fontWeight:900, lineHeight:1.1,
            color:'white', marginBottom:'1.25rem',
            textShadow:'0 2px 20px rgba(0,0,0,0.2)',
          }}>
            Report. Track.{' '}
            <span className="gradient-text" style={{
              background:'linear-gradient(135deg,#fbbf24,#f97316,#ec4899)',
              WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
              backgroundClip:'text',
            }}>Resolve.</span>
          </h1>

          <p className="animate-fade-in-up delay-100" style={{
            color:'rgba(255,255,255,0.75)', fontSize:'1.125rem',
            maxWidth:'38rem', margin:'0 auto 2.5rem',
            lineHeight:1.7,
          }}>
            Help build a better city by reporting civic issues in your neighbourhood.
            Every report matters and drives real change.
          </p>

          {/* CTA Buttons */}
          <div className="animate-fade-in-up delay-200" style={{
            display:'flex', flexWrap:'wrap', gap:'1rem',
            justifyContent:'center', marginBottom:'3rem',
          }}>
            {isAuthenticated ? (
              <Link to="/report" className="btn-accent" style={{
                padding: '0.875rem 2rem', fontSize:'1rem', borderRadius:'0.875rem',
                boxShadow:'0 6px 20px rgba(245,158,11,0.5)',
              }}>
                🔔 Report an Issue
              </Link>
            ) : (
              <Link to="/register" className="btn-accent" style={{
                padding: '0.875rem 2rem', fontSize:'1rem', borderRadius:'0.875rem',
                boxShadow:'0 6px 20px rgba(245,158,11,0.5)',
              }}>
                🔔 Get Started Free
              </Link>
            )}
            <button onClick={scrollToIssues} className="btn-outline" style={{
              padding:'0.875rem 2rem', fontSize:'1rem', borderRadius:'0.875rem',
            }}>
              View All Issues ↓
            </button>
          </div>

          {/* Floating stat cards */}
          <div className="animate-fade-in delay-300" style={{
            display:'flex', flexWrap:'wrap', gap:'1rem', justifyContent:'center',
          }}>
            {STATS_CONFIG.map(({ label, keyFn, icon, grad, glow }) => (
              <div key={label} className="glass animate-float" style={{
                padding:'1rem 1.5rem', borderRadius:'1rem',
                display:'flex', alignItems:'center', gap:'0.75rem',
                minWidth:'9rem',
              }}>
                <div style={{
                  width:'2.5rem', height:'2.5rem', borderRadius:'0.75rem',
                  background: grad, display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'1.125rem',
                  boxShadow: `0 4px 12px ${glow}`,
                }}>
                  {icon}
                </div>
                <div style={{ textAlign:'left' }}>
                  <p style={{ fontSize:'1.5rem', fontWeight:900, color:'white', lineHeight:1, margin:0 }}>
                    {keyFn(pagination, issues)}
                  </p>
                  <p style={{ fontSize:'0.7rem', color:'rgba(255,255,255,0.65)', fontWeight:600, margin:0 }}>{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CATEGORY PILLS ────────────────────────────────────────────────────── */}
      <section style={{ background:'white', borderBottom:'1px solid #f1f5f9', padding:'1rem 1.5rem' }}>
        <div style={{ maxWidth:'80rem', margin:'0 auto' }}>
          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', alignItems:'center' }}>
            {CAT_CONFIG.map(({ value, label, icon, color, bg }) => {
              const active = filters.category === value;
              return (
                <button key={value}
                  onClick={() => setFilters(f => ({ ...f, category: value, page: 1 }))}
                  style={{
                    display:'inline-flex', alignItems:'center', gap:'0.375rem',
                    padding:'0.4rem 0.875rem', borderRadius:'9999px',
                    fontSize:'0.75rem', fontWeight:700, cursor:'pointer',
                    transition:'all 0.2s ease',
                    background: active ? color : bg,
                    color: active ? 'white' : color,
                    border: `2px solid ${active ? color : 'transparent'}`,
                    boxShadow: active ? `0 4px 12px ${color}40` : 'none',
                    transform: active ? 'scale(1.05)' : 'scale(1)',
                  }}
                >
                  {icon} {label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── FILTER BAR ────────────────────────────────────────────────────────── */}
      <section style={{ maxWidth:'80rem', margin:'0 auto', width:'100%', padding:'1rem 1.5rem 0.5rem' }}>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'0.75rem', alignItems:'center' }}>
          <span style={{ fontSize:'0.75rem', fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.05em' }}>
            Filter:
          </span>

          <select name="status" value={filters.status} onChange={handleFilter} className="input-field"
            style={{ width:'auto', padding:'0.5rem 0.875rem', fontSize:'0.8rem' }}>
            <option value="">All Statuses</option>
            {STATUSES.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <select name="priority" value={filters.priority} onChange={handleFilter} className="input-field"
            style={{ width:'auto', padding:'0.5rem 0.875rem', fontSize:'0.8rem', textTransform:'capitalize' }}>
            <option value="">All Priorities</option>
            {PRIORITIES.slice(1).map(p => <option key={p} value={p} style={{ textTransform:'capitalize' }}>{p}</option>)}
          </select>

          {/* View toggle */}
          <div style={{
            display:'flex', alignItems:'center', gap:'0.25rem',
            background:'#f1f5f9', padding:'0.25rem', borderRadius:'0.75rem',
            marginLeft:'auto',
          }}>
            {[['card','🃏 Cards'],['map','🗺️ Map']].map(([mode, label]) => (
              <button key={mode} onClick={() => setViewMode(mode)} style={{
                padding:'0.375rem 0.875rem', borderRadius:'0.625rem',
                fontSize:'0.8rem', fontWeight:700, cursor:'pointer',
                background: viewMode === mode ? 'white' : 'transparent',
                color: viewMode === mode ? '#6366f1' : '#64748b',
                boxShadow: viewMode === mode ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                border:'none', transition:'all 0.2s ease',
              }}>{label}</button>
            ))}
          </div>

          {(filters.category || filters.status || filters.priority) && (
            <button onClick={() => setFilters({ category:'', status:'', priority:'', page:1 })}
              style={{
                fontSize:'0.75rem', fontWeight:700, color:'#ef4444',
                background:'#fef2f2', border:'1px solid #fecaca',
                padding:'0.375rem 0.75rem', borderRadius:'9999px', cursor:'pointer',
              }}>
              ✕ Clear filters
            </button>
          )}

          <span style={{ fontSize:'0.75rem', color:'#94a3b8' }}>
            {pagination.total} issue{pagination.total !== 1 ? 's' : ''}
          </span>
        </div>
      </section>

      {/* ── ISSUES / MAP ──────────────────────────────────────────────────────── */}
      <main id="issues-section" style={{ maxWidth:'80rem', margin:'0 auto', width:'100%', padding:'1rem 1.5rem 4rem', flex:1 }}>
        {error && (
          <div style={{
            background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626',
            padding:'0.875rem 1rem', borderRadius:'0.875rem',
            fontSize:'0.875rem', marginBottom:'1.5rem',
            display:'flex', alignItems:'center', gap:'0.5rem',
          }}>
            ⚠️ {error}
          </div>
        )}

        {viewMode === 'map' && (
          <div style={{ paddingTop:'1rem' }}>
            <Suspense fallback={<Spinner label="Loading map…" />}>
              {loading ? <Spinner label="Fetching issues…" /> : <MapView issues={issues} />}
            </Suspense>
          </div>
        )}

        {viewMode === 'card' && (
          loading ? (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1.5rem', paddingTop:'0.5rem' }}>
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : issues.length === 0 ? (
            <div className="animate-fade-in" style={{ textAlign:'center', padding:'6rem 0' }}>
              <div style={{ fontSize:'5rem', marginBottom:'1rem' }}>🔍</div>
              <h2 style={{ fontSize:'1.25rem', fontWeight:800, color:'#334155' }}>No issues found</h2>
              <p style={{ color:'#94a3b8', marginTop:'0.5rem', fontSize:'0.875rem' }}>
                Try adjusting your filters or check back later.
              </p>
            </div>
          ) : (
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1.5rem', paddingTop:'0.5rem' }}>
              {issues.map((issue) => (
                <IssueCard key={issue._id} issue={issue}
                  onClick={() => navigate(`/issues/${issue._id}`)} />
              ))}
            </div>
          )
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ display:'flex', justifyContent:'center', gap:'0.75rem', marginTop:'2.5rem', alignItems:'center' }}>
            <button
              disabled={filters.page <= 1}
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
              className="btn-secondary"
              style={{ fontSize:'0.875rem', padding:'0.5rem 1.25rem', opacity: filters.page <= 1 ? 0.4 : 1 }}
            >← Prev</button>
            <span style={{
              padding:'0.5rem 1.25rem', fontSize:'0.875rem', fontWeight:700,
              color:'#6366f1', background:'#eef2ff', borderRadius:'0.75rem',
            }}>
              {pagination.page} / {pagination.pages}
            </span>
            <button
              disabled={filters.page >= pagination.pages}
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
              className="btn-secondary"
              style={{ fontSize:'0.875rem', padding:'0.5rem 1.25rem', opacity: filters.page >= pagination.pages ? 0.4 : 1 }}
            >Next →</button>
          </div>
        )}
      </main>
    </div>
  );
}

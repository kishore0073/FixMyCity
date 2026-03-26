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

const CAT_BUTTONS = [
  { value: '',             label: 'All',         icon: '🗂️'  },
  { value: 'pothole',      label: 'Pothole',     icon: '🕳️'  },
  { value: 'garbage',     label: 'Garbage',     icon: '🗑️'  },
  { value: 'streetlight', label: 'Streetlight', icon: '💡'  },
  { value: 'drainage',    label: 'Drainage',    icon: '🌊'  },
  { value: 'water',       label: 'Water',       icon: '💧'  },
  { value: 'traffic',     label: 'Traffic',     icon: '🚦'  },
  { value: 'hazard',      label: 'Hazard',      icon: '⚠️'  },
];

function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton w-full h-44" />
      <div className="p-5 flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="skeleton h-6 w-24 rounded-full" />
          <div className="skeleton h-6 w-16 rounded-full" />
        </div>
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-5 w-3/5" />
        <div className="skeleton h-4 w-2/5 rounded-full" />
        <div className="skeleton h-4 w-full mt-2" />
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
    <div className="min-h-screen bg-slate-50 flex flex-col">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative bg-brand-900 text-white overflow-hidden">
        {/* Subtle dot pattern */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }} />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700" style={{ opacity: 0.95 }} />

        <div className="relative max-w-5xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20
            text-white/80 text-sm font-medium px-4 py-1.5 rounded-full mb-6 animate-fade-in">
            🏙️ Civic Issue Portal — Government of Jharkhand
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold mb-5 leading-tight animate-fade-in-up text-balance">
            Report. Track.{' '}
            <span className="text-accent-400">Resolve.</span>
          </h1>

          <p className="text-white/70 text-lg md:text-xl max-w-2xl mx-auto mb-8 leading-relaxed animate-fade-in-up">
            Help build a better city by reporting civic issues in your neighbourhood.
            Every report matters and drives real change.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4 justify-center mb-12 animate-fade-in-up">
            {isAuthenticated ? (
              <Link to="/report" className="btn-accent px-7 py-3 text-base rounded-xl">
                🔔 Report an Issue
              </Link>
            ) : (
              <Link to="/register" className="btn-accent px-7 py-3 text-base rounded-xl">
                🔔 Get Started
              </Link>
            )}
            <button onClick={scrollToIssues} className="btn-outline px-7 py-3 text-base rounded-xl">
              View All Issues ↓
            </button>
          </div>

          {/* Category icons */}
          <div className="flex flex-wrap gap-6 justify-center animate-fade-in">
            {[
              { icon: '🕳️', label: 'Potholes'    },
              { icon: '💡', label: 'Streetlights' },
              { icon: '🗑️', label: 'Garbage'      },
              { icon: '💧', label: 'Water'         },
              { icon: '⚠️', label: 'Hazards'      },
              { icon: '🚦', label: 'Traffic'       },
            ].map(({ icon, label }) => (
              <button
                key={label}
                onClick={() => { setFilters(f => ({ ...f, category: label.toLowerCase().replace('s',''), page: 1 })); scrollToIssues(); }}
                className="flex flex-col items-center gap-1.5 bg-white/10 hover:bg-white/20
                  border border-white/15 hover:border-white/30 px-4 py-3 rounded-xl
                  transition-all duration-200 group"
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{icon}</span>
                <span className="text-xs text-white/70 font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats + Toggle Bar ────────────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap gap-6 items-center justify-between">
          <div className="flex gap-8">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-brand-700">{pagination.total}</p>
              <p className="text-xs text-slate-500 font-medium">Total Issues</p>
            </div>
            <div className="hidden sm:block w-px bg-slate-200" />
            <div className="text-center">
              <p className="text-2xl font-extrabold text-green-600">
                {issues.filter(i => i.status === 'Resolved').length}
              </p>
              <p className="text-xs text-slate-500 font-medium">Resolved</p>
            </div>
            <div className="hidden sm:block w-px bg-slate-200" />
            <div className="text-center">
              <p className="text-2xl font-extrabold text-accent-500">
                {issues.filter(i => i.status === 'In Progress').length}
              </p>
              <p className="text-xs text-slate-500 font-medium">In Progress</p>
            </div>
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {[['card','🃏 Cards'],['map','🗺️ Map']].map(([mode, label]) => (
              <button key={mode} onClick={() => setViewMode(mode)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold
                  transition-all duration-200
                  ${viewMode === mode
                    ? 'bg-white text-brand-700 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Category Pills ────────────────────────────────────────────────── */}
      <section className="bg-white border-b border-slate-100 px-4 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap gap-2">
          {CAT_BUTTONS.map(({ value, label, icon }) => (
            <button key={value}
              onClick={() => setFilters(f => ({ ...f, category: value, page: 1 }))}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm
                font-medium border transition-all duration-150
                ${filters.category === value
                  ? 'bg-brand-700 text-white border-brand-700 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-brand-400 hover:text-brand-700'}`}>
              {icon} {label}
            </button>
          ))}
        </div>
      </section>

      {/* ── Filter Bar ────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto w-full px-4 pt-5 pb-3">
        <div className="flex flex-wrap gap-3 items-center">
          <span className="text-sm font-semibold text-slate-400">Filter:</span>
          <select name="status" value={filters.status} onChange={handleFilter}
            className="input-field !w-auto text-sm">
            <option value="">All Statuses</option>
            {STATUSES.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select name="priority" value={filters.priority} onChange={handleFilter}
            className="input-field !w-auto text-sm capitalize">
            <option value="">All Priorities</option>
            {PRIORITIES.slice(1).map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
          </select>
          {(filters.category || filters.status || filters.priority) && (
            <button onClick={() => setFilters({ category: '', status: '', priority: '', page: 1 })}
              className="text-xs text-accent-600 hover:underline font-semibold">
              ✕ Clear all
            </button>
          )}
          <span className="ml-auto text-xs text-slate-400">
            {pagination.total} issue{pagination.total !== 1 ? 's' : ''}
          </span>
        </div>
      </section>

      {/* ── Issues / Map ──────────────────────────────────────────────────── */}
      <main id="issues-section" className="max-w-7xl mx-auto w-full px-4 pb-16 flex-1">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl
            text-sm mb-6 flex items-center gap-2">
            ⚠️ {error}
          </div>
        )}

        {viewMode === 'map' && (
          <div className="pt-4">
            <Suspense fallback={<Spinner label="Loading map…" />}>
              {loading ? <Spinner label="Fetching issues…" /> : <MapView issues={issues} />}
            </Suspense>
          </div>
        )}

        {viewMode === 'card' && (
          loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : issues.length === 0 ? (
            <div className="text-center py-24 animate-fade-in">
              <div className="text-7xl mb-4">🔍</div>
              <h2 className="text-xl font-bold text-slate-600">No issues found</h2>
              <p className="text-slate-400 mt-2 text-sm">Try adjusting your filters or check back later.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
              {issues.map((issue) => (
                <IssueCard key={issue._id} issue={issue}
                  onClick={() => navigate(`/issues/${issue._id}`)} />
              ))}
            </div>
          )
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-10">
            <button disabled={filters.page <= 1}
              onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
              className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">
              ← Prev
            </button>
            <span className="px-4 py-2 text-sm text-slate-600 font-medium bg-white
              rounded-lg border border-slate-200">
              {pagination.page} / {pagination.pages}
            </span>
            <button disabled={filters.page >= pagination.pages}
              onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
              className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">
              Next →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

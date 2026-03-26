import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIssueById } from '../redux/slices/issueSlice';
import StatusBadge from '../components/StatusBadge';

const STATUS_STEPS = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'];
const STATUS_ICONS = { 'Submitted':'📥', 'Verified':'🔍', 'Assigned':'📌', 'In Progress':'🔧', 'Resolved':'✅' };

const PRIORITY_CFG = {
  high:   { bg: 'bg-red-100',    text: 'text-red-700',    label: '🔴 High'   },
  medium: { bg: 'bg-accent-100', text: 'text-accent-700', label: '🟠 Medium' },
  low:    { bg: 'bg-green-100',  text: 'text-green-700',  label: '🟢 Low'    },
};

const CATEGORY_ICONS = {
  pothole:'🕳️', garbage:'🗑️', streetlight:'💡',
  drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️',
};

function SkeletonDetail() {
  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="skeleton h-5 w-32 mb-6 rounded" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="skeleton w-full h-72 rounded-2xl mb-4" />
            <div className="bg-white rounded-2xl border border-slate-100 p-6">
              <div className="skeleton h-7 w-3/4 mb-4 rounded" />
              <div className="skeleton h-4 w-full mb-2 rounded" />
              <div className="skeleton h-4 w-4/5 rounded" />
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <div className="skeleton h-48 rounded-2xl" />
            <div className="skeleton h-32 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Horizontal Status Stepper ─────────────────────────────────────────────────
function StatusStepper({ currentStatus }) {
  const currentIdx = STATUS_STEPS.indexOf(currentStatus);
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5">
      <p className="section-title mb-5">Issue Progress</p>
      <div className="relative">
        {/* Track lines */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-slate-200" />
        <div
          className="absolute top-4 left-4 h-0.5 bg-brand-700 transition-all duration-700"
          style={{ width: currentIdx === 0 ? 0 : `calc(${(currentIdx / (STATUS_STEPS.length - 1)) * 100}% - 2rem)` }}
        />
        {/* Steps */}
        <div className="relative flex justify-between">
          {STATUS_STEPS.map((step, i) => {
            const done   = i < currentIdx;
            const active = i === currentIdx;
            return (
              <div key={step} className="flex flex-col items-center gap-2" style={{ width: '20%' }}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                  border-2 z-10 transition-all duration-300
                  ${done   ? 'bg-brand-700 border-brand-700 text-white'
                    : active ? 'bg-accent-500 border-accent-500 text-white animate-pulse-ring'
                    : 'bg-white border-slate-300 text-slate-300'}`}>
                  {done ? '✓' : STATUS_ICONS[step]}
                </div>
                <span className={`text-[10px] font-semibold text-center leading-tight transition-colors
                  ${active ? 'text-accent-600' : done ? 'text-brand-700' : 'text-slate-400'}`}>
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Info Grid ─────────────────────────────────────────────────────────────────
function InfoBox({ label, value, icon, sub }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">{label}</p>
      <p className="text-sm font-bold text-brand-900 flex items-center gap-1.5">
        <span>{icon}</span> {value}
      </p>
      {sub && <p className="text-xs text-slate-400 font-mono mt-0.5">{sub}</p>}
    </div>
  );
}

export default function IssueDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedIssue: issue, loading, error } = useSelector((s) => s.issues);
  const [lightbox, setLightbox] = useState(null);
  const [mainImg,  setMainImg]  = useState(0);

  useEffect(() => {
    dispatch(fetchIssueById(id));
    setMainImg(0);
  }, [id, dispatch]);

  if (loading) return <SkeletonDetail />;
  if (error || !issue) return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center p-4">
      <div className="text-7xl mb-4">😕</div>
      <h2 className="text-2xl font-bold text-brand-900">Issue not found</h2>
      <p className="text-slate-400 mt-1 text-sm">{error}</p>
      <Link to="/" className="btn-primary mt-6">← Back to Home</Link>
    </div>
  );

  const priCfg = PRIORITY_CFG[issue.priority] || PRIORITY_CFG.low;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}>
          <img src={issue.images[lightbox]} alt="Full view"
            className="max-w-full max-h-full rounded-2xl shadow-2xl" />
          <button className="absolute top-4 right-4 text-white text-3xl font-bold
            w-12 h-12 bg-white/10 rounded-full hover:bg-white/20 transition flex items-center justify-center"
            onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}

      <div className="max-w-5xl mx-auto">

        {/* Back link */}
        <Link to="/"
          className="inline-flex items-center gap-1.5 text-sm text-brand-600 hover:text-brand-800
            font-semibold mb-6 transition group">
          <span className="group-hover:-translate-x-1 transition-transform">←</span>
          Back to all issues
        </Link>

        {/* ── Main grid: left (images+info) | right (meta) ───────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ── LEFT COL (60%) ──────────────────────────────────────────── */}
          <div className="lg:col-span-3 flex flex-col gap-5">

            {/* Image Gallery */}
            {issue.images?.length > 0 ? (
              <div>
                {/* Main image */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-card
                  bg-slate-900 aspect-video cursor-pointer"
                  onClick={() => setLightbox(mainImg)}>
                  <img src={issue.images[mainImg]} alt="Main"
                    className="w-full h-full object-cover hover:opacity-95 transition-opacity" />
                </div>
                {/* Thumbnails */}
                {issue.images.length > 1 && (
                  <div className="flex gap-2 mt-2 overflow-x-auto">
                    {issue.images.map((src, i) => (
                      <button key={i} onClick={() => setMainImg(i)}
                        className={`shrink-0 w-20 h-16 rounded-xl overflow-hidden border-2 transition
                          ${i === mainImg ? 'border-accent-500 shadow-md' : 'border-transparent hover:border-slate-300'}`}>
                        <img src={src} alt={`Thumb ${i+1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="aspect-video rounded-2xl bg-gradient-to-br from-brand-50 to-brand-100
                flex items-center justify-center text-7xl border border-brand-100 shadow-card">
                {CATEGORY_ICONS[issue.category] || '📋'}
              </div>
            )}

            {/* Title + Description */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-6">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-100
                  px-2.5 py-1 rounded-full capitalize">
                  {CATEGORY_ICONS[issue.category]} {issue.category}
                </span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${priCfg.bg} ${priCfg.text}`}>
                  {priCfg.label} Priority
                </span>
                <StatusBadge status={issue.status} />
              </div>
              <h1 className="text-2xl font-extrabold text-brand-900 mb-4 leading-tight">
                {issue.title}
              </h1>
              <p className="text-slate-600 leading-relaxed text-[15px]">{issue.description}</p>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-3">
              <InfoBox label="Category" icon={CATEGORY_ICONS[issue.category] || '📋'}
                value={issue.category?.charAt(0).toUpperCase() + issue.category?.slice(1)} />
              <InfoBox label="Priority" icon=""
                value={priCfg.label} />
              {(issue.location?.address || issue.location?.lat) && (
                <InfoBox label="Location" icon="📍"
                  value={issue.location?.address || 'GPS coordinates only'}
                  sub={issue.location?.lat ? `${issue.location.lat}, ${issue.location.lng}` : null} />
              )}
              {issue.assignedDepartment && (
                <InfoBox label="Department" icon="🏢" value={issue.assignedDepartment} />
              )}
            </div>

            {/* Comments stub */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-6">
              <p className="section-title mb-4">💬 Community Updates</p>
              <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-6 text-center">
                <div className="text-3xl mb-2">🏗️</div>
                <p className="text-sm font-semibold text-slate-500">Department response will appear here</p>
                <p className="text-xs text-slate-400 mt-1">Official updates from the assigned department</p>
              </div>
            </div>
          </div>

          {/* ── RIGHT COL (40%) ─────────────────────────────────────────── */}
          <div className="lg:col-span-2 flex flex-col gap-5">

            {/* Status Stepper */}
            <StatusStepper currentStatus={issue.status} />

            {/* Reporter card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-5">
              <p className="section-title mb-4">Reported By</p>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-full bg-brand-700 flex items-center justify-center
                  text-white font-extrabold text-base shrink-0">
                  {issue.reportedBy?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <p className="text-sm font-bold text-brand-900">{issue.reportedBy?.name || 'Anonymous'}</p>
                  <p className="text-xs text-slate-400">{issue.reportedBy?.email}</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 space-y-1.5">
                <p>📅 Submitted on <span className="font-semibold text-slate-700">
                  {new Date(issue.createdAt).toLocaleDateString('en-IN',
                    { day: 'numeric', month: 'long', year: 'numeric' })}
                </span></p>
                <p>⏱️ Age: <span className="font-semibold text-slate-700">
                  {Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000)} days
                </span></p>
                {issue.priorityScore !== undefined && (
                  <p>🎯 Priority score: <span className="font-semibold text-slate-700">{issue.priorityScore}</span></p>
                )}
              </div>
            </div>

            {/* Share / other actions */}
            <div className="bg-brand-50 border border-brand-100 rounded-2xl p-5">
              <p className="section-title mb-3">Share This Issue</p>
              <button
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
                className="btn-secondary w-full text-sm py-2.5">
                📋 Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

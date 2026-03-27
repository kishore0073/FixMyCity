import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIssueById } from '../redux/slices/issueSlice';
import StatusBadge from '../components/StatusBadge';

const STATUS_STEPS = ['Submitted','Verified','Assigned','In Progress','Resolved'];
const STATUS_ICONS = { 'Submitted':'📥','Verified':'🔍','Assigned':'📌','In Progress':'🔧','Resolved':'✅' };
const STATUS_COLORS = {
  'Submitted':   '#94a3b8',
  'Verified':    '#3b82f6',
  'Assigned':    '#7c3aed',
  'In Progress': '#f97316',
  'Resolved':    '#10b981',
};

const PRIORITY_CFG = {
  high:   { grad:'linear-gradient(135deg,#ef4444,#dc2626)', text:'white', label:'🔴 High',   glow:'rgba(239,68,68,0.3)'   },
  medium: { grad:'linear-gradient(135deg,#f97316,#f59e0b)', text:'white', label:'🟠 Medium', glow:'rgba(249,115,22,0.3)'  },
  low:    { grad:'linear-gradient(135deg,#10b981,#059669)', text:'white', label:'🟢 Low',    glow:'rgba(16,185,129,0.3)'  },
};

const CATEGORY_ICONS = { pothole:'🕳️',garbage:'🗑️',streetlight:'💡',drainage:'🌊',water:'💧',traffic:'🚦',hazard:'⚠️' };
const CAT_COLOR = {
  pothole:'#ef4444',garbage:'#22c55e',streetlight:'#eab308',
  drainage:'#3b82f6',water:'#06b6d4',traffic:'#f97316',hazard:'#d946ef',
};

function SkeletonDetail() {
  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', padding:'2rem 1.5rem' }}>
      <div style={{ maxWidth:'80rem', margin:'0 auto' }}>
        <div className="skeleton" style={{ height:'1.25rem', width:'8rem', marginBottom:'1.5rem', borderRadius:'0.5rem' }} />
        <div style={{ display:'grid', gridTemplateColumns:'3fr 2fr', gap:'1.5rem' }}>
          <div>
            <div className="skeleton" style={{ width:'100%', height:'18rem', borderRadius:'1.25rem', marginBottom:'1rem' }} />
            <div style={{ background:'white', borderRadius:'1.25rem', padding:'1.5rem' }}>
              <div className="skeleton" style={{ height:'1.75rem', width:'75%', marginBottom:'1rem', borderRadius:'0.5rem' }} />
              <div className="skeleton" style={{ height:'1rem', width:'100%', marginBottom:'0.5rem', borderRadius:'0.5rem' }} />
              <div className="skeleton" style={{ height:'1rem', width:'80%', borderRadius:'0.5rem' }} />
            </div>
          </div>
          <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            <div className="skeleton" style={{ height:'12rem', borderRadius:'1.25rem' }} />
            <div className="skeleton" style={{ height:'8rem', borderRadius:'1.25rem' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusStepper({ currentStatus }) {
  const currentIdx = STATUS_STEPS.indexOf(currentStatus);
  return (
    <div style={{
      background:'white', borderRadius:'1.25rem',
      border:'1px solid #f1f5f9',
      boxShadow:'0 4px 16px rgba(0,0,0,0.06)',
      padding:'1.25rem',
    }}>
      <p style={{ fontSize:'0.65rem', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'1.25rem' }}>
        Issue Progress
      </p>
      <div style={{ position:'relative' }}>
        {/* Track */}
        <div style={{ position:'absolute', top:'1rem', left:'1rem', right:'1rem', height:'3px', background:'#e2e8f0', borderRadius:'9999px' }} />
        {/* Progress */}
        <div style={{
          position:'absolute', top:'1rem', left:'1rem', height:'3px',
          borderRadius:'9999px',
          background:`linear-gradient(90deg, #6366f1, ${STATUS_COLORS[currentStatus] || '#10b981'})`,
          transition:'width 0.7s ease',
          width: currentIdx === 0 ? 0 : `calc(${(currentIdx / (STATUS_STEPS.length - 1)) * 100}% - 1rem)`,
          boxShadow:'0 2px 8px rgba(99,102,241,0.3)',
        }} />
        {/* Steps */}
        <div style={{ position:'relative', display:'flex', justifyContent:'space-between' }}>
          {STATUS_STEPS.map((step, i) => {
            const done   = i < currentIdx;
            const active = i === currentIdx;
            const color  = STATUS_COLORS[step];
            return (
              <div key={step} style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.375rem', width:'20%' }}>
                <div style={{
                  width:'2rem', height:'2rem', borderRadius:'9999px',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'0.75rem', fontWeight:900, zIndex:10,
                  background: done ? 'linear-gradient(135deg,#6366f1,#7c3aed)' : active ? `linear-gradient(135deg,${color},${color})` : 'white',
                  color: done || active ? 'white' : '#cbd5e1',
                  border: done || active ? 'none' : '2px solid #e2e8f0',
                  boxShadow: active ? `0 4px 12px ${color}50` : done ? '0 2px 6px rgba(99,102,241,0.3)' : 'none',
                  transition:'all 0.4s ease',
                }}>
                  {done ? '✓' : STATUS_ICONS[step]}
                </div>
                <span style={{
                  fontSize:'0.6rem', fontWeight:700, textAlign:'center', lineHeight:1.2,
                  color: active ? color : done ? '#6366f1' : '#94a3b8',
                  transition:'color 0.3s',
                }}>{step}</span>
              </div>
            );
          })}
        </div>
      </div>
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
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', padding:'1rem', background:'#f8fafc' }}>
      <div style={{ fontSize:'5rem', marginBottom:'1rem' }}>😕</div>
      <h2 style={{ fontSize:'1.5rem', fontWeight:900, color:'#1e293b' }}>Issue not found</h2>
      <p style={{ color:'#64748b', marginTop:'0.375rem', fontSize:'0.875rem' }}>{error}</p>
      <Link to="/" className="btn-primary" style={{ marginTop:'1.5rem' }}>← Back to Home</Link>
    </div>
  );

  const priCfg = PRIORITY_CFG[issue.priority] || PRIORITY_CFG.low;
  const catColor = CAT_COLOR[issue.category] || '#6366f1';

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', fontFamily:"'Inter',sans-serif" }}>

      {/* Lightbox */}
      {lightbox !== null && (
        <div style={{
          position:'fixed', inset:0, zIndex:50, background:'rgba(0,0,0,0.92)',
          display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem',
        }} onClick={() => setLightbox(null)}>
          <img src={issue.images[lightbox]} alt="Full view"
            style={{ maxWidth:'100%', maxHeight:'100%', borderRadius:'1.25rem', boxShadow:'0 20px 60px rgba(0,0,0,0.5)' }} />
          <button style={{
            position:'absolute', top:'1rem', right:'1rem',
            width:'3rem', height:'3rem', borderRadius:'9999px',
            background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)',
            border:'1px solid rgba(255,255,255,0.2)',
            color:'white', fontSize:'1.25rem', fontWeight:900,
            cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center',
          }} onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}

      {/* Hero image banner */}
      {issue.images?.length > 0 ? (
        <div style={{ width:'100%', height:'22rem', position:'relative', overflow:'hidden', cursor:'pointer' }}
          onClick={() => setLightbox(mainImg)}>
          <img src={issue.images[mainImg]} alt="Main"
            style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          <div style={{
            position:'absolute', inset:0,
            background:'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)',
          }} />
          <div style={{ position:'absolute', bottom:'1.5rem', left:'1.5rem', right:'1.5rem' }}>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
              <span style={{
                background: priCfg.grad, color:'white',
                padding:'0.3rem 0.875rem', borderRadius:'9999px',
                fontSize:'0.75rem', fontWeight:700,
                boxShadow:`0 4px 12px ${priCfg.glow}`,
              }}>{priCfg.label} Priority</span>
              <span style={{
                background:'rgba(255,255,255,0.15)', backdropFilter:'blur(8px)',
                color:'white', padding:'0.3rem 0.875rem', borderRadius:'9999px',
                border:'1px solid rgba(255,255,255,0.25)',
                fontSize:'0.75rem', fontWeight:700, textTransform:'capitalize',
              }}>
                {CATEGORY_ICONS[issue.category]} {issue.category}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          width:'100%', height:'14rem',
          background:`linear-gradient(135deg, ${catColor}20, ${catColor}08)`,
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:'6rem', borderBottom:`4px solid ${catColor}`,
        }}>
          {CATEGORY_ICONS[issue.category] || '📋'}
        </div>
      )}

      <div style={{ maxWidth:'80rem', margin:'0 auto', padding:'2rem 1.5rem 4rem' }}>

        {/* Back link */}
        <Link to="/" style={{
          display:'inline-flex', alignItems:'center', gap:'0.375rem',
          color:'#6366f1', fontWeight:700, fontSize:'0.875rem',
          textDecoration:'none', marginBottom:'1.5rem',
          background:'#eef2ff', padding:'0.5rem 1rem', borderRadius:'0.75rem',
          border:'1px solid #c7d2fe',
          transition:'all 0.2s',
        }}>← Back to all issues</Link>

        {/* Thumbnails row (if multiple images) */}
        {issue.images?.length > 1 && (
          <div style={{ display:'flex', gap:'0.625rem', marginBottom:'1.5rem', overflowX:'auto' }}>
            {issue.images.map((src, i) => (
              <button key={i} onClick={() => setMainImg(i)} style={{
                flexShrink:0, width:'5rem', height:'4rem',
                borderRadius:'0.75rem', overflow:'hidden', cursor:'pointer',
                border: `2px solid ${i === mainImg ? '#6366f1' : '#e2e8f0'}`,
                boxShadow: i === mainImg ? '0 4px 12px rgba(99,102,241,0.3)' : 'none',
                transition:'all 0.2s', padding:0, background:'none',
              }}>
                <img src={src} alt={`Thumb ${i+1}`} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              </button>
            ))}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'3fr 2fr', gap:'1.5rem' }}>

          {/* ── LEFT ──────────────────────────────────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>

            {/* Title + description */}
            <div style={{
              background:'white', borderRadius:'1.25rem',
              border:'1px solid #f1f5f9', boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
              padding:'1.5rem',
            }}>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem', marginBottom:'1rem' }}>
                <span style={{
                  background:`${catColor}15`, color:catColor,
                  border:`1px solid ${catColor}30`,
                  padding:'0.25rem 0.75rem', borderRadius:'9999px',
                  fontSize:'0.75rem', fontWeight:700, textTransform:'capitalize',
                }}>
                  {CATEGORY_ICONS[issue.category]} {issue.category}
                </span>
                <span style={{
                  background: issue.priority==='high' ? '#fef2f2' : issue.priority==='medium' ? '#fff7ed' : '#f0fdf4',
                  color: issue.priority==='high' ? '#dc2626' : issue.priority==='medium' ? '#c2410c' : '#15803d',
                  padding:'0.25rem 0.75rem', borderRadius:'9999px',
                  fontSize:'0.75rem', fontWeight:700,
                }}>
                  {priCfg.label} Priority
                </span>
                <StatusBadge status={issue.status} />
              </div>
              <h1 style={{ fontSize:'1.5rem', fontWeight:900, color:'#1e293b', marginBottom:'1rem', lineHeight:1.25 }}>
                {issue.title}
              </h1>
              <p style={{ color:'#475569', lineHeight:1.75, fontSize:'0.9375rem' }}>{issue.description}</p>
            </div>

            {/* Info badges grid */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
              {[
                { label:'Category', icon:CATEGORY_ICONS[issue.category]||'📋', value:issue.category?.charAt(0).toUpperCase()+issue.category?.slice(1), color:catColor },
                { label:'Priority',  icon:'', value:priCfg.label, color: issue.priority==='high'?'#ef4444':issue.priority==='medium'?'#f97316':'#10b981' },
                ...(issue.location?.address||issue.location?.lat ? [{ label:'Location', icon:'📍', value:issue.location?.address||'GPS only', sub:issue.location?.lat?`${issue.location.lat}, ${issue.location.lng}`:null, color:'#6366f1' }] : []),
                ...(issue.assignedDepartment ? [{ label:'Department', icon:'🏢', value:issue.assignedDepartment, color:'#7c3aed' }] : []),
              ].map(({ label, icon, value, sub, color }) => (
                <div key={label} style={{
                  background:'white', border:`1px solid ${color}20`,
                  borderLeft:`4px solid ${color}`,
                  borderRadius:'0.875rem', padding:'1rem',
                  boxShadow:'0 2px 6px rgba(0,0,0,0.04)',
                }}>
                  <p style={{ fontSize:'0.65rem', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:'0.375rem' }}>
                    {label}
                  </p>
                  <p style={{ fontSize:'0.875rem', fontWeight:700, color:'#1e293b', display:'flex', alignItems:'center', gap:'0.375rem', margin:0 }}>
                    <span>{icon}</span> {value}
                  </p>
                  {sub && <p style={{ fontSize:'0.7rem', fontFamily:'monospace', color:'#64748b', margin:'0.25rem 0 0' }}>{sub}</p>}
                </div>
              ))}
            </div>

            {/* Comments stub */}
            <div style={{
              background:'white', borderRadius:'1.25rem',
              border:'1px solid #f1f5f9', boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
              padding:'1.5rem',
            }}>
              <p style={{ fontSize:'0.65rem', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'1rem' }}>
                💬 Community Updates
              </p>
              <div style={{
                background:'#f8fafc', border:'2px dashed #e2e8f0',
                borderRadius:'0.875rem', padding:'1.5rem', textAlign:'center',
              }}>
                <div style={{ fontSize:'2.5rem', marginBottom:'0.5rem' }}>🏗️</div>
                <p style={{ fontWeight:700, color:'#475569', fontSize:'0.875rem' }}>Department response will appear here</p>
                <p style={{ fontSize:'0.75rem', color:'#94a3b8', marginTop:'0.25rem' }}>
                  Official updates from the assigned department
                </p>
              </div>
            </div>
          </div>

          {/* ── RIGHT (sidebar) ────────────────────────────────────────────── */}
          <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>

            {/* Status stepper */}
            <StatusStepper currentStatus={issue.status} />

            {/* Reporter card — gradient sidebar style */}
            <div style={{
              background:'linear-gradient(135deg,#6366f1,#7c3aed)',
              borderRadius:'1.25rem', padding:'1.25rem',
              boxShadow:'0 8px 24px rgba(99,102,241,0.3)',
            }}>
              <p style={{ fontSize:'0.65rem', fontWeight:800, color:'rgba(255,255,255,0.6)', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'1rem' }}>
                Reported By
              </p>
              <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem' }}>
                <div style={{
                  width:'2.75rem', height:'2.75rem', borderRadius:'9999px',
                  background:'rgba(255,255,255,0.2)', border:'2px solid rgba(255,255,255,0.3)',
                  color:'white', fontWeight:900, fontSize:'1rem',
                  display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
                }}>
                  {issue.reportedBy?.name?.[0]?.toUpperCase() || '?'}
                </div>
                <div>
                  <p style={{ fontSize:'0.9375rem', fontWeight:800, color:'white', margin:0 }}>
                    {issue.reportedBy?.name || 'Anonymous'}
                  </p>
                  <p style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.6)', margin:0 }}>
                    {issue.reportedBy?.email}
                  </p>
                </div>
              </div>
              <div style={{
                background:'rgba(255,255,255,0.1)', borderRadius:'0.75rem', padding:'0.875rem',
                display:'flex', flexDirection:'column', gap:'0.5rem',
              }}>
                {[
                  { label:'📅 Submitted', value: new Date(issue.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' }) },
                  { label:'⏱️ Age', value: `${Math.floor((Date.now() - new Date(issue.createdAt)) / 86400000)} days` },
                  ...(issue.priorityScore !== undefined ? [{ label:'🎯 Priority Score', value: issue.priorityScore }] : []),
                ].map(({ label, value }) => (
                  <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                    <span style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.6)', fontWeight:600 }}>{label}</span>
                    <span style={{ fontSize:'0.75rem', color:'white', fontWeight:700 }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Share */}
            <div style={{
              background:'white', borderRadius:'1.25rem',
              border:'1px solid #f1f5f9', boxShadow:'0 2px 8px rgba(0,0,0,0.04)',
              padding:'1.25rem',
            }}>
              <p style={{ fontSize:'0.65rem', fontWeight:800, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:'0.875rem' }}>
                Share This Issue
              </p>
              <button
                onClick={() => navigator.clipboard?.writeText(window.location.href)}
                className="btn-secondary" style={{ width:'100%', fontSize:'0.875rem' }}>
                📋 Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="3fr 2fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

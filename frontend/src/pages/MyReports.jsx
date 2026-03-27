import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIssues } from '../redux/slices/issueSlice';
import IssueCard from '../components/IssueCard';

const STATUS_ORDER = ['Submitted','Verified','Assigned','In Progress','Resolved'];

const STAT_CONFIG = [
  { key:'total',      label:'Total',       icon:'📊', grad:'linear-gradient(135deg,#6366f1,#7c3aed)', glow:'rgba(99,102,241,0.25)',  text:'#4338ca' },
  { key:'resolved',   label:'Resolved',    icon:'✅', grad:'linear-gradient(135deg,#10b981,#059669)', glow:'rgba(16,185,129,0.25)',  text:'#047857' },
  { key:'pending',    label:'Pending',     icon:'🕐', grad:'linear-gradient(135deg,#f59e0b,#f97316)', glow:'rgba(245,158,11,0.25)',  text:'#b45309' },
  { key:'inProgress', label:'In Progress', icon:'🔄', grad:'linear-gradient(135deg,#7c3aed,#a855f7)', glow:'rgba(124,58,237,0.25)',  text:'#6d28d9' },
];

function SkeletonCard() {
  return (
    <div style={{ background:'white', borderRadius:'1.25rem', overflow:'hidden', border:'1px solid #f1f5f9', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
      <div className="skeleton" style={{ width:'100%', height:'11rem' }} />
      <div style={{ padding:'1.125rem', display:'flex', flexDirection:'column', gap:'0.625rem' }}>
        <div className="skeleton" style={{ height:'1rem', width:'80%' }} />
        <div className="skeleton" style={{ height:'1rem', width:'60%' }} />
        <div className="skeleton" style={{ height:'0.75rem', width:'40%', borderRadius:'9999px' }} />
      </div>
    </div>
  );
}

export default function MyReports() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { issues, loading, error } = useSelector((s) => s.issues);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchIssues({ limit:100 }));
  }, [dispatch]);

  const myIssues = issues.filter(
    (issue) => issue.reportedBy?._id === user?.id || issue.reportedBy?.id === user?.id
  );

  const counts = STATUS_ORDER.reduce((acc, s) => {
    acc[s] = myIssues.filter(i => i.status === s).length;
    return acc;
  }, {});

  const statValues = {
    total:      myIssues.length,
    resolved:   counts['Resolved'] || 0,
    pending:    counts['Submitted'] || 0,
    inProgress: counts['In Progress'] || 0,
  };

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', fontFamily:"'Inter',sans-serif" }}>

      {/* ── GRADIENT HEADER ─────────────────────────────────────────────────── */}
      <div style={{
        background:'linear-gradient(-45deg,#4338ca,#6366f1,#7c3aed)',
        backgroundSize:'200% 200%',
        animation:'gradientShift 6s ease infinite',
        padding:'2.5rem 1.5rem 5rem',
        position:'relative', overflow:'hidden',
      }}>
        <div style={{
          position:'absolute', inset:0, opacity:0.06,
          backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)',
          backgroundSize:'28px 28px',
        }} />
        <div style={{ maxWidth:'80rem', margin:'0 auto', position:'relative' }}>
          <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'1rem' }}>
            <div>
              <h1 style={{ fontSize:'1.875rem', fontWeight:900, color:'white', margin:0, textShadow:'0 2px 12px rgba(0,0,0,0.2)' }}>
                📋 My Reports
              </h1>
              <p style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.9rem', margin:'0.25rem 0 0' }}>
                Civic issues reported by {user?.name || 'you'}
              </p>
            </div>
            <Link to="/report" className="btn-accent" style={{
              padding:'0.75rem 1.5rem', fontSize:'0.9rem',
              boxShadow:'0 6px 20px rgba(245,158,11,0.45)',
            }}>
              + Report New Issue
            </Link>
          </div>
        </div>
      </div>

      <div style={{ maxWidth:'80rem', margin:'-3rem auto 0', padding:'0 1.5rem 4rem' }}>

        {/* ── STAT CARDS ──────────────────────────────────────────────────────── */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
          {STAT_CONFIG.map(({ key, label, icon, grad, glow, text }) => (
            <div key={key} className="animate-fade-in-up" style={{
              background:'white', borderRadius:'1.25rem',
              border:'1px solid #f1f5f9',
              boxShadow:`0 4px 16px ${glow}, 0 2px 6px rgba(0,0,0,0.04)`,
              padding:'1.125rem',
              display:'flex', alignItems:'center', gap:'0.875rem',
              transition:'all 0.3s ease',
            }}>
              <div style={{
                width:'3rem', height:'3rem', borderRadius:'0.875rem',
                background: grad, display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'1.375rem', flexShrink:0,
                boxShadow:`0 4px 12px ${glow}`,
              }}>{icon}</div>
              <div>
                <p style={{ fontSize:'1.75rem', fontWeight:900, color:text, lineHeight:1, margin:0 }}>
                  {statValues[key]}
                </p>
                <p style={{ fontSize:'0.75rem', color:'#64748b', fontWeight:600, margin:0, marginTop:'0.125rem' }}>{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626',
            padding:'0.875rem 1rem', borderRadius:'0.875rem', fontSize:'0.875rem', marginBottom:'1rem',
          }}>⚠️ {error}</div>
        )}

        {/* Content */}
        {loading ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1.5rem' }}>
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : myIssues.length === 0 ? (
          <div className="animate-scale-in" style={{
            textAlign:'center', padding:'5rem 2rem',
            background:'white', borderRadius:'1.5rem',
            border:'1px solid #f1f5f9',
            boxShadow:'0 4px 20px rgba(99,102,241,0.08)',
          }}>
            <div style={{ fontSize:'5rem', marginBottom:'1rem' }}>📭</div>
            <h2 style={{ fontSize:'1.375rem', fontWeight:900, color:'#1e293b', marginBottom:'0.5rem' }}>
              No reports yet!
            </h2>
            <p style={{ color:'#64748b', fontSize:'0.9375rem', lineHeight:1.6, marginBottom:'1.75rem' }}>
              You haven't reported any civic issues yet.<br />
              <span style={{ fontWeight:700, background:'linear-gradient(135deg,#6366f1,#7c3aed)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
                Be the change your city needs!
              </span>
            </p>
            <Link to="/report" className="btn-accent" style={{ padding:'0.875rem 2rem', fontSize:'1rem' }}>
              📝 Report Your First Issue
            </Link>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(300px, 1fr))', gap:'1.5rem' }}>
            {myIssues.map((issue) => (
              <IssueCard key={issue._id} issue={issue}
                onClick={() => navigate(`/issues/${issue._id}`)} />
            ))}
          </div>
        )}

        {!loading && myIssues.length > 0 && (
          <p style={{ textAlign:'center', fontSize:'0.75rem', color:'#94a3b8', marginTop:'1.5rem' }}>
            {myIssues.length} issue{myIssues.length !== 1 ? 's' : ''} reported by you
          </p>
        )}
      </div>

      <style>{`
        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}

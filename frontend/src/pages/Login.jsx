import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearError } from '../redux/slices/authSlice';

const FEATURES = [
  { icon: '📍', text: 'Report civic issues near you' },
  { icon: '📊', text: 'Track progress in real-time' },
  { icon: '✅', text: 'Get notified when resolved' },
  { icon: '🏙️', text: 'Make your city better' },
];

export default function Login() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((s) => s.auth);

  const [form,    setForm]    = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/');
    return () => dispatch(clearError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(result)) navigate('/');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#f8fafc',
      fontFamily: "'Inter', sans-serif",
    }}>
      {/* ── LEFT PANEL ─────────────────────────────────────────────────────── */}
      <div className="hero-gradient animate-slide-in-left" style={{
        flex: '0 0 45%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 2.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background decoration */}
        <div style={{
          position:'absolute', inset:0, opacity:0.06,
          backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)',
          backgroundSize:'32px 32px',
        }} />
        <div className="animate-float" style={{
          position:'absolute', top:'-6rem', right:'-6rem',
          width:'20rem', height:'20rem', borderRadius:'9999px',
          background:'rgba(255,255,255,0.07)', filter:'blur(40px)',
        }} />
        <div className="animate-float delay-300" style={{
          position:'absolute', bottom:'-4rem', left:'-4rem',
          width:'16rem', height:'16rem', borderRadius:'9999px',
          background:'rgba(255,255,255,0.05)', filter:'blur(30px)',
        }} />

        <div style={{ position:'relative', textAlign:'center', maxWidth:'24rem' }}>
          {/* Logo */}
          <div style={{
            width:'5rem', height:'5rem',
            background:'rgba(255,255,255,0.15)',
            borderRadius:'1.5rem',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'2.5rem',
            margin:'0 auto 1.5rem',
            border:'1px solid rgba(255,255,255,0.25)',
            boxShadow:'0 8px 24px rgba(0,0,0,0.15)',
          }}>🏙️</div>

          <h1 style={{
            fontSize:'2.25rem', fontWeight:900,
            color:'white', marginBottom:'0.75rem',
            textShadow:'0 2px 12px rgba(0,0,0,0.2)',
          }}>
            Fix My<span style={{ color:'#fbbf24' }}>City</span>
          </h1>
          <p style={{
            color:'rgba(255,255,255,0.75)', fontSize:'1.0625rem',
            lineHeight:1.6, marginBottom:'2.5rem',
          }}>
            Join thousands of citizens making their communities better — one report at a time.
          </p>

          {/* Feature list */}
          <div style={{ display:'flex', flexDirection:'column', gap:'0.875rem', textAlign:'left' }}>
            {FEATURES.map(({ icon, text }) => (
              <div key={text} style={{
                display:'flex', alignItems:'center', gap:'0.75rem',
                background:'rgba(255,255,255,0.1)',
                border:'1px solid rgba(255,255,255,0.15)',
                padding:'0.625rem 1rem', borderRadius:'0.875rem',
              }}>
                <span style={{ fontSize:'1.25rem' }}>{icon}</span>
                <span style={{ color:'rgba(255,255,255,0.9)', fontSize:'0.875rem', fontWeight:600 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL ────────────────────────────────────────────────────── */}
      <div className="animate-slide-in-right" style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 3rem',
        background: 'white',
      }}>
        <div style={{ width:'100%', maxWidth:'26rem' }}>
          <div style={{ marginBottom:'2rem' }}>
            <h2 style={{
              fontSize:'1.875rem', fontWeight:900, color:'#1e293b',
              marginBottom:'0.375rem',
            }}>Welcome back 👋</h2>
            <p style={{ color:'#64748b', fontSize:'0.9375rem' }}>
              Sign in to your FixMyCity account
            </p>
          </div>

          {error && (
            <div className="animate-fade-in" style={{
              background:'#fef2f2', border:'2px solid #fecaca',
              color:'#dc2626', padding:'0.875rem 1rem',
              borderRadius:'0.875rem', fontSize:'0.875rem',
              display:'flex', alignItems:'center', gap:'0.5rem',
              marginBottom:'1.25rem',
            }}>
              <span>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
            {/* Email */}
            <div>
              <label className="label" htmlFor="login-email">Email Address</label>
              <input
                id="login-email" name="email" type="email" required autoComplete="email"
                className="input-field" placeholder="you@example.com"
                value={form.email} onChange={handleChange}
              />
            </div>

            {/* Password */}
            <div>
              <label className="label" htmlFor="login-password">Password</label>
              <div style={{ position:'relative' }}>
                <input
                  id="login-password" name="password"
                  type={showPwd ? 'text' : 'password'}
                  required autoComplete="current-password"
                  className="input-field" placeholder="••••••••"
                  style={{ paddingRight:'2.75rem' }}
                  value={form.password} onChange={handleChange}
                />
                <button type="button" tabIndex={-1}
                  onClick={() => setShowPwd(!showPwd)}
                  style={{
                    position:'absolute', right:'0.75rem', top:'50%', transform:'translateY(-50%)',
                    background:'none', border:'none', cursor:'pointer',
                    color:'#94a3b8', fontSize:'1rem',
                  }}
                >{showPwd ? '🙈' : '👁️'}</button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading} className="btn-primary" style={{
              width:'100%', padding:'0.875rem', fontSize:'1rem',
              borderRadius:'0.875rem', marginTop:'0.25rem',
            }}>
              {loading ? (
                <>
                  <svg className="animate-spin" style={{ width:'1.125rem', height:'1.125rem' }} viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Signing In…
                </>
              ) : '🚀 Sign In'}
            </button>

            <p style={{ textAlign:'center', fontSize:'0.875rem', color:'#64748b' }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color:'#6366f1', fontWeight:700, textDecoration:'none' }}>
                Register here →
              </Link>
            </p>
          </form>

          <p style={{ textAlign:'center', color:'#94a3b8', fontSize:'0.75rem', marginTop:'2rem' }}>
            FixMyCity © 2025 — Government of Jharkhand
          </p>
        </div>
      </div>

      {/* Hide left panel on small screens */}
      <style>{`
        @media (max-width: 768px) {
          .hero-gradient { display: none !important; }
        }
      `}</style>
    </div>
  );
}

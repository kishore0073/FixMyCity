import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../redux/slices/authSlice';

const FEATURES = [
  { icon: '🌆', text: 'Report potholes, garbage & more' },
  { icon: '📡', text: 'Real-time status updates' },
  { icon: '🤝', text: 'Connect with local government' },
  { icon: '🏆', text: 'Be a civic hero in your area' },
];

export default function Register() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((s) => s.auth);

  const [form,    setForm]    = useState({ name:'', email:'', password:'', role:'citizen', department:'' });
  const [showPwd, setShowPwd] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/');
    return () => dispatch(clearError());
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form };
    if (form.role !== 'admin') delete payload.department;
    const result = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(result)) {
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    }
  };

  return (
    <div style={{
      minHeight:'100vh', display:'flex',
      background:'#f8fafc', fontFamily:"'Inter', sans-serif",
    }}>

      {/* ── LEFT PANEL ─────────────────────────────────────────────────────── */}
      <div style={{
        flex:'0 0 45%',
        background:'linear-gradient(-45deg,#4338ca,#6366f1,#7c3aed,#a855f7)',
        backgroundSize:'400% 400%',
        animation:'gradientShift 8s ease infinite',
        display:'flex', flexDirection:'column',
        alignItems:'center', justifyContent:'center',
        padding:'3rem 2.5rem', position:'relative', overflow:'hidden',
      }} className="reg-left">
        <div style={{
          position:'absolute', inset:0, opacity:0.06,
          backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)',
          backgroundSize:'32px 32px',
        }} />
        <div className="animate-float" style={{
          position:'absolute', top:'-5rem', left:'-5rem',
          width:'18rem', height:'18rem', borderRadius:'9999px',
          background:'rgba(255,255,255,0.07)', filter:'blur(40px)',
        }} />

        <div style={{ position:'relative', textAlign:'center', maxWidth:'24rem' }}>
          <div style={{
            width:'5rem', height:'5rem',
            background:'rgba(255,255,255,0.15)',
            borderRadius:'1.5rem',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:'2.5rem', margin:'0 auto 1.5rem',
            border:'1px solid rgba(255,255,255,0.25)',
            boxShadow:'0 8px 24px rgba(0,0,0,0.15)',
          }}>📋</div>

          <h1 style={{
            fontSize:'2.25rem', fontWeight:900,
            color:'white', marginBottom:'0.75rem',
          }}>
            Join <span style={{ color:'#fbbf24' }}>FixMyCity</span>
          </h1>
          <p style={{
            color:'rgba(255,255,255,0.75)', fontSize:'1rem',
            lineHeight:1.65, marginBottom:'2.5rem',
          }}>
            Create your account and start making a difference in your community today.
          </p>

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
        flex:1, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'2rem 3rem', background:'white', overflowY:'auto',
      }}>
        <div style={{ width:'100%', maxWidth:'26rem' }}>
          <div style={{ marginBottom:'1.75rem' }}>
            <h2 style={{ fontSize:'1.875rem', fontWeight:900, color:'#1e293b', marginBottom:'0.375rem' }}>
              Create account 🚀
            </h2>
            <p style={{ color:'#64748b', fontSize:'0.9375rem' }}>Fill in your details to get started</p>
          </div>

          {error && (
            <div className="animate-fade-in" style={{
              background:'#fef2f2', border:'2px solid #fecaca',
              color:'#dc2626', padding:'0.875rem 1rem',
              borderRadius:'0.875rem', fontSize:'0.875rem',
              display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem',
            }}>
              <span>⚠️</span> {error}
            </div>
          )}
          {success && (
            <div className="animate-fade-in" style={{
              background:'#f0fdf4', border:'2px solid #bbf7d0',
              color:'#15803d', padding:'0.875rem 1rem',
              borderRadius:'0.875rem', fontSize:'0.875rem',
              display:'flex', alignItems:'center', gap:'0.5rem', marginBottom:'1rem',
            }}>
              ✅ Account created! Redirecting to login…
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
            {/* Name */}
            <div>
              <label className="label" htmlFor="reg-name">Full Name</label>
              <input id="reg-name" name="name" type="text" required className="input-field"
                placeholder="Rahul Sharma" value={form.name} onChange={handleChange} />
            </div>

            {/* Email */}
            <div>
              <label className="label" htmlFor="reg-email">Email Address</label>
              <input id="reg-email" name="email" type="email" required className="input-field"
                placeholder="you@example.com" value={form.email} onChange={handleChange} />
            </div>

            {/* Password */}
            <div>
              <label className="label" htmlFor="reg-password">
                Password <span style={{ color:'#94a3b8', fontWeight:400, fontSize:'0.7rem' }}>(min 6 chars)</span>
              </label>
              <div style={{ position:'relative' }}>
                <input id="reg-password" name="password"
                  type={showPwd ? 'text' : 'password'}
                  required minLength={6} className="input-field"
                  placeholder="••••••••" style={{ paddingRight:'2.75rem' }}
                  value={form.password} onChange={handleChange} />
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

            {/* Role */}
            <div>
              <label className="label" htmlFor="reg-role">Role</label>
              <select id="reg-role" name="role" className="input-field"
                value={form.role} onChange={handleChange}>
                <option value="citizen">🧑 Citizen</option>
                <option value="admin">🛡️ Admin / Government Official</option>
              </select>
            </div>

            {/* Department */}
            {form.role === 'admin' && (
              <div className="animate-fade-in">
                <label className="label" htmlFor="reg-department">Department</label>
                <input id="reg-department" name="department" type="text" className="input-field"
                  placeholder="e.g. Public Works, Sanitation…"
                  value={form.department} onChange={handleChange} />
              </div>
            )}

            {/* Submit */}
            <button type="submit" disabled={loading || success}
              className="btn-primary" style={{
                width:'100%', padding:'0.875rem', fontSize:'1rem',
                borderRadius:'0.875rem', marginTop:'0.375rem',
                opacity: loading || success ? 0.7 : 1,
              }}>
              {loading ? (
                <>
                  <svg className="animate-spin" style={{ width:'1.125rem', height:'1.125rem' }} viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Creating Account…
                </>
              ) : '✨ Create Account'}
            </button>

            <p style={{ textAlign:'center', fontSize:'0.875rem', color:'#64748b' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color:'#6366f1', fontWeight:700, textDecoration:'none' }}>
                Sign in →
              </Link>
            </p>
          </form>

          <p style={{ textAlign:'center', color:'#94a3b8', fontSize:'0.75rem', marginTop:'1.5rem' }}>
            FixMyCity © 2025 — Government of Jharkhand
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .reg-left { display: none !important; } }
        @keyframes gradientShift {
          0%   { background-position: 0% 50%; }
          50%  { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}

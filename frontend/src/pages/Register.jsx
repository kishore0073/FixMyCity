import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError } from '../redux/slices/authSlice';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((s) => s.auth);

  const [form,    setForm]    = useState({ name: '', email: '', password: '', role: 'citizen', department: '' });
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
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in-up">

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* Navy header band */}
          <div className="bg-brand-700 px-8 py-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
            <div className="relative">
              <div className="w-16 h-16 bg-white/15 rounded-2xl flex items-center justify-center
                text-3xl mx-auto mb-3 border border-white/20">
                📋
              </div>
              <h1 className="text-2xl font-bold text-white">Create Account</h1>
              <p className="text-white/60 text-sm mt-1">Join FixMyCity and make a difference</p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 py-8 flex flex-col gap-4">

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <span>✅</span> Account created! Redirecting to login…
              </div>
            )}

            {/* Name */}
            <div>
              <label htmlFor="reg-name" className="label">Full Name</label>
              <input id="reg-name" name="name" type="text" required className="input-field"
                placeholder="Rahul Sharma" value={form.name} onChange={handleChange} />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="label">Email Address</label>
              <input id="reg-email" name="email" type="email" required className="input-field"
                placeholder="you@example.com" value={form.email} onChange={handleChange} />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="label">
                Password <span className="text-slate-400 font-normal">(min 6 chars)</span>
              </label>
              <div className="relative">
                <input id="reg-password" name="password"
                  type={showPwd ? 'text' : 'password'}
                  required minLength={6} className="input-field pr-11"
                  placeholder="••••••••" value={form.password} onChange={handleChange} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400
                    hover:text-slate-600 transition-colors text-sm" tabIndex={-1}>
                  {showPwd ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Role */}
            <div>
              <label htmlFor="reg-role" className="label">Role</label>
              <select id="reg-role" name="role" className="input-field" value={form.role} onChange={handleChange}>
                <option value="citizen">🧑 Citizen</option>
                <option value="admin">🛡️ Admin / Government Official</option>
              </select>
            </div>

            {/* Department — admin only */}
            {form.role === 'admin' && (
              <div className="animate-fade-in">
                <label htmlFor="reg-department" className="label">Department</label>
                <input id="reg-department" name="department" type="text" className="input-field"
                  placeholder="e.g. Public Works, Sanitation…"
                  value={form.department} onChange={handleChange} />
              </div>
            )}

            <button type="submit" disabled={loading || success}
              className="btn-accent w-full text-base py-3 mt-1 rounded-xl">
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Creating Account…
                </>
              ) : 'Create Account →'}
            </button>

            <p className="text-center text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="text-accent-600 font-semibold hover:underline">Sign in</Link>
            </p>
          </form>
        </div>

        <p className="text-center text-slate-400 text-xs mt-4">
          FixMyCity © 2025 — Government of Jharkhand
        </p>
      </div>
    </div>
  );
}

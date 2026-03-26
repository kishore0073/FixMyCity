import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [menuOpen, setMenuOpen] = useState(false);

  const isCitizen = user?.role === 'citizen';
  const isAdmin   = user?.role === 'admin';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
    setMenuOpen(false);
  };

  const close = () => setMenuOpen(false);

  const NavLinks = ({ mobile = false }) => (
    <>
      <Link to="/" onClick={close}
        className={mobile ? 'mobile-nav-link' : 'nav-link'}>
        Home
      </Link>

      {isAuthenticated && isCitizen && (
        <>
          <Link to="/report" onClick={close}
            className={mobile ? 'mobile-nav-link' : 'nav-link'}>
            Report Issue
          </Link>
          <Link to="/my-reports" onClick={close}
            className={mobile ? 'mobile-nav-link' : 'nav-link'}>
            My Reports
          </Link>
        </>
      )}

      {isAuthenticated && isAdmin && (
        <Link to="/admin" onClick={close}
          className={mobile ? 'mobile-nav-link' : 'nav-link'}>
          Admin Dashboard
        </Link>
      )}
    </>
  );

  return (
    <>
      {/* Orange top accent strip */}
      <div className="h-1 w-full bg-accent-500" />

      <nav className="bg-brand-700 shadow-nav sticky top-1 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center
                text-xl group-hover:bg-white/25 transition-colors duration-200">
                🏙️
              </div>
              <div className="leading-tight">
                <p className="font-bold text-lg text-white leading-none">
                  Fix My<span className="text-accent-400">City</span>
                </p>
                <p className="text-white/50 text-[10px] font-medium tracking-wide">CIVIC PORTAL</p>
              </div>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-6">
              <NavLinks />
            </div>

            {/* Desktop auth area */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  {/* User pill */}
                  <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg">
                    <div className="w-7 h-7 rounded-full bg-accent-500 flex items-center justify-center
                      text-white text-xs font-bold shrink-0">
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="leading-tight">
                      <p className="text-white text-sm font-semibold leading-none">{user?.name}</p>
                      <p className="text-white/50 text-[10px] capitalize">{user?.role}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout}
                    className="text-sm font-semibold px-4 py-1.5 rounded-lg bg-white/10
                      text-white hover:bg-red-500/80 transition-all duration-200">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login"
                    className="nav-link text-sm font-semibold">
                    Login
                  </Link>
                  <Link to="/register"
                    className="btn-accent text-sm px-4 py-2 rounded-lg">
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              className="md:hidden flex flex-col gap-1.5 p-2 rounded-lg hover:bg-white/10 transition"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              <span className={`block w-5 h-0.5 bg-white transition-all duration-300
                ${menuOpen ? 'translate-y-2 rotate-45' : ''}`} />
              <span className={`block w-5 h-0.5 bg-white transition-all duration-300
                ${menuOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-5 h-0.5 bg-white transition-all duration-300
                ${menuOpen ? '-translate-y-2 -rotate-45' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div className={`md:hidden border-t border-white/10 overflow-hidden transition-all duration-300
          ${menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-4 py-4 flex flex-col gap-1">
            <NavLinks mobile />

            <div className="border-t border-white/10 mt-3 pt-3">
              {isAuthenticated ? (
                <>
                  <p className="text-white/60 text-xs px-3 mb-2">
                    Signed in as <span className="text-white font-semibold">{user?.name}</span>
                    <span className="ml-1 capitalize text-accent-400">({user?.role})</span>
                  </p>
                  <button onClick={handleLogout}
                    className="mobile-nav-link text-red-300 hover:text-red-200 w-full text-left">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={close} className="mobile-nav-link">Login</Link>
                  <Link to="/register" onClick={close} className="mobile-nav-link">Register</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <style>{`
        .mobile-nav-link {
          display: block;
          padding: 0.625rem 0.75rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 500;
          color: rgba(255,255,255,0.8);
          transition: all 0.15s;
        }
        .mobile-nav-link:hover {
          background: rgba(255,255,255,0.1);
          color: white;
        }
      `}</style>
    </>
  );
}

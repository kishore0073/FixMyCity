import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: '🏠' },
];

const CITIZEN_ITEMS = [
  { to: '/report',     label: 'Report Issue', icon: '📝' },
  { to: '/my-reports', label: 'My Reports',   icon: '📋' },
];

const ADMIN_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: '🛡️' },
];

export default function Navbar() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const location  = useLocation();
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [scrolled,   setScrolled]   = useState(false);

  const isCitizen = user?.role === 'citizen';
  const isAdmin   = user?.role === 'admin';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const links = [
    ...NAV_ITEMS,
    ...(isAuthenticated && isCitizen ? CITIZEN_ITEMS : []),
    ...(isAuthenticated && isAdmin   ? ADMIN_ITEMS   : []),
  ];

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <>
      <nav
        style={{
          background: scrolled
            ? 'rgba(67,56,202,0.85)'
            : 'linear-gradient(135deg, #4338ca 0%, #6366f1 50%, #7c3aed 100%)',
          backdropFilter: scrolled ? 'blur(16px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
          boxShadow: scrolled
            ? '0 8px 32px rgba(99,102,241,0.3)'
            : '0 4px 16px rgba(99,102,241,0.2)',
          transition: 'all 0.3s ease',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '4rem' }}>

            {/* Logo */}
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
              <div style={{
                width: '2.25rem', height: '2.25rem',
                background: 'rgba(255,255,255,0.2)',
                borderRadius: '0.75rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.25rem',
                border: '1px solid rgba(255,255,255,0.3)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
              }}>🏙️</div>
              <div>
                <p style={{ fontWeight: 900, fontSize: '1.125rem', color: 'white', lineHeight: 1, margin: 0 }}>
                  Fix My<span style={{ color: '#fbbf24' }}>City</span>
                </p>
                <p style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.6)', fontWeight: 700, letterSpacing: '0.1em', margin: 0 }}>
                  CIVIC PORTAL
                </p>
              </div>
            </Link>

            {/* Desktop links */}
            <div style={{ display: 'none' }} className="md-nav-links">
              {links.map(({ to, label, icon }) => (
                <Link key={to} to={to} className="nav-link" style={{
                  padding: '0.375rem 0.75rem',
                  borderRadius: '0.5rem',
                  background: isActive(to) ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: 'white',
                  fontWeight: isActive(to) ? 700 : 500,
                  display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                }}>
                  <span>{icon}</span> {label}
                </Link>
              ))}
            </div>

            {/* Desktop auth */}
            <div className="desktop-auth">
              {isAuthenticated ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {/* User avatar pill */}
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    background: 'rgba(255,255,255,0.15)',
                    border: '1px solid rgba(255,255,255,0.25)',
                    padding: '0.375rem 0.75rem',
                    borderRadius: '2rem',
                  }}>
                    <div style={{
                      width: '1.75rem', height: '1.75rem',
                      borderRadius: '9999px',
                      background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontSize: '0.7rem', fontWeight: 800,
                      boxShadow: '0 2px 8px rgba(245,158,11,0.4)',
                    }}>
                      {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ lineHeight: 1 }}>
                      <p style={{ color: 'white', fontSize: '0.75rem', fontWeight: 700, margin: 0 }}>{user?.name}</p>
                      <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.6rem', margin: 0, textTransform: 'capitalize' }}>{user?.role}</p>
                    </div>
                  </div>
                  <button onClick={handleLogout} style={{
                    padding: '0.375rem 0.875rem',
                    background: 'rgba(239,68,68,0.2)',
                    border: '1px solid rgba(239,68,68,0.4)',
                    color: '#fca5a5',
                    borderRadius: '0.625rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                    onMouseOver={e => { e.currentTarget.style.background='rgba(239,68,68,0.35)'; e.currentTarget.style.color='white'; }}
                    onMouseOut={e => { e.currentTarget.style.background='rgba(239,68,68,0.2)'; e.currentTarget.style.color='#fca5a5'; }}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  <Link to="/login" style={{
                    color: 'rgba(255,255,255,0.85)', fontWeight: 600, fontSize: '0.875rem',
                    textDecoration: 'none', padding: '0.375rem 0.75rem',
                    borderRadius: '0.5rem', transition: 'all 0.2s',
                  }}>Login</Link>
                  <Link to="/report" style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.375rem',
                    background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                    color: 'white', fontWeight: 700, fontSize: '0.8rem',
                    padding: '0.5rem 1rem', borderRadius: '0.625rem',
                    textDecoration: 'none',
                    boxShadow: '0 4px 12px rgba(245,158,11,0.5)',
                    transition: 'all 0.2s', border: 'none',
                  }}>
                    🔔 Report Issue
                  </Link>
                </div>
              )}
            </div>

            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="hamburger-btn"
              aria-label="Toggle menu"
              style={{
                display: 'none',
                flexDirection: 'column', gap: '5px',
                padding: '0.5rem',
                background: 'rgba(255,255,255,0.1)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '0.625rem',
                cursor: 'pointer',
              }}
            >
              {[0,1,2].map(i => (
                <span key={i} style={{
                  display: 'block', width: '20px', height: '2px',
                  background: 'white', borderRadius: '2px',
                  transition: 'all 0.3s ease',
                  transform: menuOpen
                    ? i === 0 ? 'translateY(7px) rotate(45deg)'
                    : i === 1 ? 'scaleX(0)'
                    : 'translateY(-7px) rotate(-45deg)'
                    : 'none',
                  opacity: menuOpen && i === 1 ? 0 : 1,
                }} />
              ))}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <div style={{
          overflow: 'hidden',
          maxHeight: menuOpen ? '24rem' : 0,
          opacity: menuOpen ? 1 : 0,
          transition: 'all 0.35s ease',
          borderTop: menuOpen ? '1px solid rgba(255,255,255,0.1)' : 'none',
        }}>
          <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {links.map(({ to, label, icon }) => (
              <Link key={to} to={to} style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.625rem 0.75rem', borderRadius: '0.625rem',
                color: isActive(to) ? 'white' : 'rgba(255,255,255,0.75)',
                background: isActive(to) ? 'rgba(255,255,255,0.15)' : 'transparent',
                fontWeight: isActive(to) ? 700 : 500,
                fontSize: '0.875rem', textDecoration: 'none',
                transition: 'all 0.2s',
              }}>
                {icon} {label}
              </Link>
            ))}
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '0.5rem', paddingTop: '0.75rem' }}>
              {isAuthenticated ? (
                <>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                    Signed in as <span style={{ color: 'white', fontWeight: 700 }}>{user?.name}</span>
                  </p>
                  <button onClick={handleLogout} style={{
                    width: '100%', textAlign: 'left', padding: '0.5rem 0.75rem',
                    background: 'rgba(239,68,68,0.15)', border: 'none',
                    color: '#fca5a5', borderRadius: '0.5rem', cursor: 'pointer',
                    fontSize: '0.875rem', fontWeight: 700,
                  }}>
                    Logout
                  </button>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <Link to="/login" style={{
                    padding: '0.5rem 0.75rem', color: 'rgba(255,255,255,0.8)',
                    textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem',
                  }}>Login</Link>
                  <Link to="/register" style={{
                    padding: '0.5rem 0.75rem', textAlign: 'center',
                    background: 'linear-gradient(135deg, #f59e0b, #f97316)',
                    color: 'white', borderRadius: '0.625rem',
                    textDecoration: 'none', fontWeight: 700, fontSize: '0.875rem',
                  }}>Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <style>{`
        @media (min-width: 768px) {
          .md-nav-links { display: flex !important; align-items: center; gap: 0.25rem; }
          .desktop-auth  { display: flex !important; }
          .hamburger-btn { display: none !important; }
        }
        @media (max-width: 767px) {
          .desktop-auth  { display: none !important; }
          .hamburger-btn { display: flex !important; }
        }
      `}</style>
    </>
  );
}

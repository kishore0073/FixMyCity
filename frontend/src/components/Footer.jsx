import { Link } from 'react-router-dom';

const LINKS = [
  { label: 'Home',           to: '/'          },
  { label: 'Report Issue',  to: '/report'     },
  { label: 'My Reports',   to: '/my-reports' },
  { label: 'Login',         to: '/login'      },
  { label: 'Register',      to: '/register'   },
];

export default function Footer() {
  return (
    <footer className="bg-brand-900 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 sm:grid-cols-3 gap-8">

        {/* Col 1 — Brand */}
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center text-xl">
              🏙️
            </div>
            <div className="leading-tight">
              <p className="font-bold text-lg text-white">
                Fix My<span className="text-accent-400">City</span>
              </p>
              <p className="text-brand-300 text-xs">Civic Issue Portal</p>
            </div>
          </div>
          <p className="text-brand-300 text-sm leading-relaxed">
            Empowering citizens to report, track, and resolve civic issues across Jharkhand.
          </p>
        </div>

        {/* Col 2 — Quick Links */}
        <div>
          <p className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-4">
            Quick Links
          </p>
          <ul className="flex flex-col gap-2">
            {LINKS.map(({ label, to }) => (
              <li key={label}>
                <Link to={to}
                  className="text-sm text-brand-300 hover:text-accent-400 transition-colors duration-200">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3 — Contact */}
        <div>
          <p className="text-xs font-bold text-brand-400 uppercase tracking-widest mb-4">
            Contact
          </p>
          <ul className="flex flex-col gap-2 text-sm text-brand-300">
            <li>📧 support@fixmycity.jh.gov.in</li>
            <li>📞 1800-XXX-XXXX (Toll Free)</li>
            <li>🏢 Urban Development Dept.</li>
            <li className="text-brand-400">Govt. of Jharkhand</li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-brand-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center
          justify-between gap-2 text-xs text-brand-400">
          <span>FixMyCity &nbsp;|&nbsp; Government of Jharkhand &nbsp;|&nbsp; © 2025</span>
          <span>Built for citizens, powered by technology</span>
        </div>
      </div>
    </footer>
  );
}

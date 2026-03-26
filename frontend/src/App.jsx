import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastProvider }  from './contexts/ToastContext';
import Navbar         from './components/Navbar';
import Footer         from './components/Footer';
import Home           from './pages/Home';
import Login          from './pages/Login';
import Register       from './pages/Register';
import ReportIssue    from './pages/ReportIssue';
import IssueDetail    from './pages/IssueDetail';
import MyReports      from './pages/MyReports';
import AdminDashboard from './pages/AdminDashboard';

// ── Route guards ──────────────────────────────────────────────────────────────

// Already-logged-in users → home
function PublicRoute({ children }) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}

// Unauthenticated → /login
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useSelector((s) => s.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Non-admin → /login or /
function AdminRoute({ children }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth);
  if (!isAuthenticated)       return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="min-h-screen flex flex-col">
          <Navbar />

          <div className="flex-1 flex flex-col">
            <Routes>
              {/* Public */}
              <Route path="/"           element={<Home />} />
              <Route path="/issues/:id" element={<IssueDetail />} />

              {/* Auth pages */}
              <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

              {/* Protected — citizen */}
              <Route path="/report"     element={<ProtectedRoute><ReportIssue /></ProtectedRoute>} />
              <Route path="/my-reports" element={<ProtectedRoute><MyReports /></ProtectedRoute>} />

              {/* Protected — admin only */}
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <Footer />
        </div>
      </ToastProvider>
    </BrowserRouter>
  );
}

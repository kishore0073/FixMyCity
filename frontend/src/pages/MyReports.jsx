import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchIssues } from '../redux/slices/issueSlice';
import IssueCard from '../components/IssueCard';

const CATEGORY_ICONS = { pothole:'🕳️', garbage:'🗑️', streetlight:'💡', drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️' };
const STATUS_ORDER   = ['Submitted','Verified','Assigned','In Progress','Resolved'];

function SkeletonCard() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton w-full h-44" />
      <div className="p-5 flex flex-col gap-3">
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-4 w-3/5" />
        <div className="skeleton h-4 w-2/5 rounded-full" />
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
    dispatch(fetchIssues({ limit: 100 }));
  }, [dispatch]);

  const myIssues = issues.filter(
    (issue) => issue.reportedBy?._id === user?.id || issue.reportedBy?.id === user?.id
  );

  // Per-status counts
  const counts = STATUS_ORDER.reduce((acc, s) => {
    acc[s] = myIssues.filter(i => i.status === s).length;
    return acc;
  }, {});

  const statChips = [
    { label: 'Total',       value: myIssues.length,          bg: 'bg-brand-50 text-brand-700 border-brand-200'   },
    { label: 'Pending',     value: counts['Submitted'] || 0, bg: 'bg-slate-100 text-slate-600 border-slate-200'  },
    { label: 'In Progress', value: counts['In Progress'] || 0, bg: 'bg-orange-50 text-orange-700 border-orange-200' },
    { label: 'Resolved',    value: counts['Resolved'] || 0,  bg: 'bg-green-50 text-green-700 border-green-200'   },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">

        {/* Page Header */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-brand-900">📋 My Reports</h1>
              <p className="text-slate-500 text-sm mt-0.5">Civic issues reported by you</p>
            </div>
            <Link to="/report" className="btn-accent text-sm shrink-0">
              + Report New Issue
            </Link>
          </div>

          {/* Stats chips */}
          {myIssues.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
              {statChips.map(({ label, value, bg }) => (
                <span key={label} className={`flex items-center gap-1.5 text-xs font-semibold
                  px-3 py-1.5 rounded-full border ${bg}`}>
                  <span className="text-base font-extrabold">{value}</span> {label}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-4">
            ⚠️ {error}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : myIssues.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-2xl border border-slate-100 shadow-card animate-fade-in">
            <div className="text-6xl mb-4">📭</div>
            <h2 className="text-xl font-bold text-slate-700">No reports yet</h2>
            <p className="text-slate-400 text-sm mt-1 mb-6">
              You haven't reported any civic issues yet. <br />Be the change your city needs!
            </p>
            <Link to="/report" className="btn-accent px-6 py-2.5">
              📝 Report Your First Issue
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {myIssues.map((issue) => (
              <IssueCard key={issue._id} issue={issue}
                onClick={() => navigate(`/issues/${issue._id}`)} />
            ))}
          </div>
        )}

        {!loading && myIssues.length > 0 && (
          <p className="text-center text-xs text-slate-400 mt-6">
            {myIssues.length} issue{myIssues.length !== 1 ? 's' : ''} reported by you
          </p>
        )}
      </div>
    </div>
  );
}

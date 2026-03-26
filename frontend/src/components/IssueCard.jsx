import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const PRIORITY_BORDER = {
  high:   'border-t-red-500',
  medium: 'border-t-accent-500',
  low:    'border-t-green-500',
};

const PRIORITY_BADGE = {
  high:   'bg-red-50 text-red-600 border border-red-200',
  medium: 'bg-accent-50 text-accent-700 border border-accent-200',
  low:    'bg-green-50 text-green-700 border border-green-200',
};

const CATEGORY_ICONS = {
  pothole:     '🕳️',
  garbage:     '🗑️',
  streetlight: '💡',
  drainage:    '🌊',
  water:       '💧',
  traffic:     '🚦',
  hazard:      '⚠️',
};

export default function IssueCard({ issue, onClick }) {
  const border  = PRIORITY_BORDER[issue.priority] || 'border-t-slate-300';
  const priCls  = PRIORITY_BADGE[issue.priority]  || PRIORITY_BADGE.low;

  return (
    <div
      onClick={onClick}
      className={`card border-t-4 ${border} flex flex-col overflow-hidden animate-fade-in-up
        ${onClick ? 'card-hover cursor-pointer' : ''}`}
    >
      {/* Thumbnail */}
      {issue.images?.length > 0 ? (
        <img
          src={issue.images[0]}
          alt={issue.title}
          className="w-full h-44 object-cover"
        />
      ) : (
        <div className="w-full h-44 bg-gradient-to-br from-brand-50 to-brand-100
          flex items-center justify-center text-5xl">
          {CATEGORY_ICONS[issue.category] || '📋'}
        </div>
      )}

      {/* Body */}
      <div className="p-5 flex flex-col gap-3 flex-1">

        {/* Category + Priority */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-100
            px-2.5 py-1 rounded-full capitalize">
            {CATEGORY_ICONS[issue.category]} {issue.category}
          </span>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${priCls}`}>
            {issue.priority}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-bold text-brand-900 line-clamp-2 leading-snug">
          {issue.title}
        </h3>

        {/* Status */}
        <StatusBadge status={issue.status} />

        {/* Location */}
        {issue.location?.address && (
          <p className="text-xs text-slate-400 flex items-center gap-1.5 truncate">
            <span>📍</span>
            <span className="truncate">{issue.location.address}</span>
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between text-xs text-slate-400 border-t
          border-slate-100 pt-3 mt-auto">
          <span className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-brand-700 text-white flex items-center
              justify-center font-bold text-[10px]">
              {issue.reportedBy?.name?.[0]?.toUpperCase() || '?'}
            </span>
            <span className="font-medium text-slate-500">
              {issue.reportedBy?.name || 'Anonymous'}
            </span>
          </span>
          <span>{new Date(issue.createdAt).toLocaleDateString('en-IN',
            { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>

        {/* View Details CTA */}
        {onClick && (
          <div className="flex items-center justify-end">
            <span className="text-xs font-bold text-accent-500 hover:text-accent-600
              flex items-center gap-1 transition-colors">
              View Details <span className="text-sm">→</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

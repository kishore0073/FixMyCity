// MapView — lazy-loaded to avoid Leaflet window reference issues

import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

const PRIORITY_COLOR = {
  high:   '#ef4444',
  medium: '#f97316',
  low:    '#22c55e',
};

const CATEGORY_ICONS = {
  pothole:'🕳️', garbage:'🗑️', streetlight:'💡',
  drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️',
};

export default function MapView({ issues }) {
  // Only issues that have GPS coordinates
  const mappable = issues.filter(
    (i) => i.location?.lat && i.location?.lng
  );

  if (mappable.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-5xl mb-4">🗺️</div>
        <h3 className="text-lg font-semibold text-slate-600">No GPS Data Yet</h3>
        <p className="text-slate-400 text-sm mt-1 max-w-xs">
          Issues reported with GPS location will appear here as map markers.
        </p>
      </div>
    );
  }

  // Center map on first mappable issue, fallback to India center
  const center = [
    mappable[0].location.lat,
    mappable[0].location.lng,
  ];

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ height: '520px' }}>
      <MapContainer
        center={center}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {mappable.map((issue) => (
          <CircleMarker
            key={issue._id}
            center={[issue.location.lat, issue.location.lng]}
            radius={10}
            pathOptions={{
              color:       PRIORITY_COLOR[issue.priority] || '#6b7280',
              fillColor:   PRIORITY_COLOR[issue.priority] || '#6b7280',
              fillOpacity: 0.85,
              weight:      2,
            }}
          >
            <Popup minWidth={200}>
              <div className="text-sm">
                <p className="font-bold text-slate-800 mb-1">{issue.title}</p>
                <p className="text-slate-500 text-xs mb-1">
                  {CATEGORY_ICONS[issue.category]} {issue.category} &nbsp;·&nbsp;
                  <span className="capitalize">{issue.priority} priority</span>
                </p>
                <p className="text-slate-500 text-xs mb-2">
                  Status: <span className="font-semibold">{issue.status}</span>
                </p>
                <Link
                  to={`/issues/${issue._id}`}
                  className="inline-block text-xs text-blue-600 font-semibold hover:underline"
                >
                  View Details →
                </Link>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>

      {/* Legend */}
      <div className="flex items-center gap-4 px-4 py-2 bg-white border-t border-slate-100 text-xs text-slate-600">
        <span className="font-semibold text-slate-500">Priority:</span>
        {[['#ef4444','High'],['#f97316','Medium'],['#22c55e','Low']].map(([color, label]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
        <span className="ml-auto text-slate-400">{mappable.length} of {issues.length} issues mapped</span>
      </div>
    </div>
  );
}

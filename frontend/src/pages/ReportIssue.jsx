import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api';

const CATEGORIES = ['pothole', 'garbage', 'streetlight', 'drainage', 'water', 'traffic', 'hazard'];
const CATEGORY_ICONS = { pothole:'🕳️', garbage:'🗑️', streetlight:'💡', drainage:'🌊', water:'💧', traffic:'🚦', hazard:'⚠️' };
const PRIORITIES = [
  { value: 'low',    label: 'Low',    ring: 'ring-green-400',  bg: 'bg-green-500'  },
  { value: 'medium', label: 'Medium', ring: 'ring-accent-400', bg: 'bg-accent-500' },
  { value: 'high',   label: 'High',   ring: 'ring-red-400',    bg: 'bg-red-500'    },
];
const STEPS = [
  { id: 1, label: 'Photos',   icon: '📸' },
  { id: 2, label: 'Location', icon: '📍' },
  { id: 3, label: 'Details',  icon: '📝' },
];

// ── Step Indicator ────────────────────────────────────────────────────────────
function StepBar({ current }) {
  return (
    <div className="mb-8">
      {/* Progress track */}
      <div className="relative flex items-center justify-between mb-2 px-4">
        {/* Background line */}
        <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-0.5 bg-slate-200" />
        {/* Filled portion */}
        <div
          className="absolute left-8 top-1/2 -translate-y-1/2 h-0.5 bg-accent-500 transition-all duration-500"
          style={{ width: `calc(${((current - 1) / (STEPS.length - 1)) * 100}% - 2rem)` }}
        />
        {/* Circles */}
        {STEPS.map(({ id, icon }) => {
          const done    = id < current;
          const active  = id === current;
          return (
            <div key={id} className="relative z-10 flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center
                text-sm font-bold border-2 transition-all duration-300
                ${done    ? 'bg-brand-700 border-brand-700 text-white'
                  : active ? 'bg-accent-500 border-accent-500 text-white animate-pulse-ring'
                  : 'bg-white border-slate-300 text-slate-400'}`}>
                {done ? '✓' : active ? icon : id}
              </div>
            </div>
          );
        })}
      </div>
      {/* Labels */}
      <div className="flex justify-between px-4">
        {STEPS.map(({ id, label }) => (
          <span key={id} className={`text-xs font-semibold transition-colors
            ${id === current ? 'text-accent-600' : id < current ? 'text-brand-700' : 'text-slate-400'}`}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ReportIssue() {
  const navigate  = useNavigate();
  const { token } = useSelector((s) => s.auth);

  const [step,          setStep]          = useState(1);
  const [imageFiles,    setImageFiles]    = useState([]);
  const [previews,      setPreviews]      = useState([]);
  const [gpsLoading,    setGpsLoading]    = useState(false);
  const [gpsError,      setGpsError]      = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError,   setSubmitError]   = useState('');
  const [success,       setSuccess]       = useState(false);
  const [dragOver,      setDragOver]      = useState(false);

  const [form, setForm] = useState({
    lat: '', lng: '', address: '',
    title: '', description: '',
    category: 'pothole', priority: 'low',
  });

  const handleImages = useCallback((files) => {
    const merged = [...imageFiles, ...Array.from(files)].slice(0, 3);
    setImageFiles(merged);
    setPreviews(merged.map(f => URL.createObjectURL(f)));
  }, [imageFiles]);

  const removeImage = (idx) => {
    const newFiles = imageFiles.filter((_, i) => i !== idx);
    setImageFiles(newFiles);
    setPreviews(newFiles.map(f => URL.createObjectURL(f)));
  };

  const detectLocation = () => {
    if (!navigator.geolocation) { setGpsError('Geolocation not supported.'); return; }
    setGpsLoading(true); setGpsError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) }));
        setGpsLoading(false);
      },
      (err) => { setGpsError(err.message || 'Could not get location.'); setGpsLoading(false); }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true); setSubmitError('');
    try {
      const fd = new FormData();
      fd.append('title',       form.title);
      fd.append('description', form.description);
      fd.append('category',    form.category);
      fd.append('priority',    form.priority);
      fd.append('location',    JSON.stringify({ lat: Number(form.lat), lng: Number(form.lng), address: form.address }));
      imageFiles.forEach(file => fd.append('images', file));
      await api.post('/issues', fd, { headers: { 'Content-Type': undefined } });
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit issue.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center animate-fade-in-up">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center
            text-4xl mx-auto mb-5">✅</div>
          <h2 className="text-2xl font-bold text-brand-900">Issue Reported!</h2>
          <p className="text-slate-500 mt-2">Thank you for helping improve our city. Redirecting…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center gap-2 bg-brand-700 text-white text-xs
            font-semibold px-4 py-1.5 rounded-full mb-3">
            🏙️ FixMyCity — Civic Report
          </div>
          <h1 className="text-3xl font-extrabold text-brand-900">Report an Issue</h1>
          <p className="text-slate-500 text-sm mt-1">Complete all 3 steps to submit your civic report</p>
        </div>

        <div className="bg-white rounded-2xl shadow-card-hover border border-slate-100 p-6 sm:p-8">
          <StepBar current={step} />

          {/* ── STEP 1: Images ─────────────────────────────────────────── */}
          {step === 1 && (
            <div className="animate-fade-in">
              <h2 className="text-base font-bold text-brand-900 mb-0.5">Upload Photos</h2>
              <p className="text-sm text-slate-400 mb-4">Up to 3 images showing the issue (optional)</p>

              {imageFiles.length < 3 && (
                <div
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); handleImages(e.dataTransfer.files); }}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => document.getElementById('img-upload').click()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                    transition-all duration-200 mb-4
                    ${dragOver ? 'border-accent-500 bg-accent-50' : 'border-slate-300 hover:border-accent-400 hover:bg-slate-50'}`}
                >
                  <div className="text-4xl mb-3">📸</div>
                  <p className="text-sm font-semibold text-slate-600">Click or drag images here</p>
                  <p className="text-xs text-slate-400 mt-1">JPEG, PNG, WebP · max 5MB · {3 - imageFiles.length} more allowed</p>
                  <input id="img-upload" type="file" accept="image/jpeg,image/png,image/webp"
                    multiple className="hidden" onChange={(e) => handleImages(e.target.files)} />
                </div>
              )}

              {previews.length > 0 && (
                <div className="grid grid-cols-3 gap-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative group rounded-xl overflow-hidden border border-slate-200 aspect-square">
                      <img src={src} alt={`Preview ${i+1}`} className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeImage(i)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full
                          text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── STEP 2: Location ───────────────────────────────────────── */}
          {step === 2 && (
            <div className="animate-fade-in flex flex-col gap-4">
              <div>
                <h2 className="text-base font-bold text-brand-900 mb-0.5">Issue Location</h2>
                <p className="text-sm text-slate-400">Use GPS or enter the address manually</p>
              </div>

              <button type="button" onClick={detectLocation} disabled={gpsLoading}
                className="btn-primary w-full justify-center py-3">
                {gpsLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    Detecting location…
                  </>
                ) : '📍 Detect My Location via GPS'}
              </button>

              {gpsError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5
                  rounded-lg text-sm flex items-center gap-2">
                  ⚠️ {gpsError}
                </div>
              )}

              {form.lat && form.lng && (
                <div className="flex items-center gap-2.5 bg-green-50 border border-green-200
                  px-4 py-3 rounded-xl">
                  <span className="text-green-600 font-bold text-lg">✓</span>
                  <div>
                    <p className="text-xs font-semibold text-green-700">GPS coordinates detected</p>
                    <p className="text-xs font-mono text-green-600">{form.lat}, {form.lng}</p>
                  </div>
                </div>
              )}

              <div className="border-t border-slate-100 pt-4">
                <label htmlFor="address" className="label">
                  Address / Landmark <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input id="address" name="address" type="text" className="input-field"
                  placeholder="e.g. Near City Mall, MG Road, Ranchi"
                  value={form.address} onChange={handleChange} />
              </div>
            </div>
          )}

          {/* ── STEP 3: Details ────────────────────────────────────────── */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="animate-fade-in flex flex-col gap-4">
              <div>
                <h2 className="text-base font-bold text-brand-900 mb-0.5">Issue Details</h2>
                <p className="text-sm text-slate-400">Describe the problem so it can be addressed quickly</p>
              </div>

              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  ⚠️ {submitError}
                </div>
              )}

              <div>
                <label htmlFor="title" className="label">Title</label>
                <input id="title" name="title" type="text" required minLength={5}
                  className="input-field" placeholder="e.g. Large pothole near Main Street intersection"
                  value={form.title} onChange={handleChange} />
              </div>

              <div>
                <label htmlFor="description" className="label">Description</label>
                <textarea id="description" name="description" required minLength={10} rows={4}
                  className="input-field resize-none"
                  placeholder="Describe the issue — exact location, severity, how long it's been there…"
                  value={form.description} onChange={handleChange} />
              </div>

              <div>
                <label htmlFor="category" className="label">Category</label>
                <select id="category" name="category" className="input-field" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map(c => (
                    <option key={c} value={c}>{CATEGORY_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">Priority</label>
                <div className="flex gap-3">
                  {PRIORITIES.map(({ value, label, ring, bg }) => (
                    <label key={value}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl
                        border-2 cursor-pointer text-sm font-semibold transition-all
                        ${form.priority === value
                          ? `${bg} text-white border-transparent shadow-md`
                          : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" name="priority" value={value} className="hidden"
                        checked={form.priority === value} onChange={handleChange} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={submitLoading}
                className="btn-accent w-full text-base py-3 mt-1 rounded-xl">
                {submitLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    Submitting Report…
                  </>
                ) : '🚀 Submit Issue Report'}
              </button>
            </form>
          )}

          {/* Nav buttons */}
          <div className="flex justify-between mt-6 pt-5 border-t border-slate-100">
            <button type="button" onClick={() => setStep(s => s - 1)}
              disabled={step === 1}
              className="btn-secondary text-sm disabled:opacity-30">
              ← Back
            </button>
            {step < 3 && (
              <button type="button" onClick={() => setStep(s => s + 1)}
                className="btn-accent text-sm px-6">
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

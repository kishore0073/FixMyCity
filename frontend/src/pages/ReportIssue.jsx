import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../utils/api';

const CATEGORIES = [
  { value:'pothole',     label:'Pothole',     icon:'🕳️', color:'#ef4444', bg:'#fef2f2', border:'#fecaca' },
  { value:'garbage',     label:'Garbage',     icon:'🗑️', color:'#22c55e', bg:'#f0fdf4', border:'#bbf7d0' },
  { value:'streetlight', label:'Streetlight', icon:'💡', color:'#eab308', bg:'#fefce8', border:'#fde68a' },
  { value:'drainage',    label:'Drainage',    icon:'🌊', color:'#3b82f6', bg:'#eff6ff', border:'#bfdbfe' },
  { value:'water',       label:'Water',       icon:'💧', color:'#06b6d4', bg:'#ecfeff', border:'#a5f3fc' },
  { value:'traffic',     label:'Traffic',     icon:'🚦', color:'#f97316', bg:'#fff7ed', border:'#fed7aa' },
  { value:'hazard',      label:'Hazard',      icon:'⚠️', color:'#d946ef', bg:'#fdf4ff', border:'#f0abfc' },
];

const PRIORITIES = [
  { value:'low',    label:'Low',    icon:'🟢', color:'#10b981', bg:'#f0fdf4', border:'#bbf7d0', grad:'linear-gradient(135deg,#10b981,#059669)' },
  { value:'medium', label:'Medium', icon:'🟠', color:'#f97316', bg:'#fff7ed', border:'#fed7aa', grad:'linear-gradient(135deg,#f97316,#f59e0b)' },
  { value:'high',   label:'High',   icon:'🔴', color:'#ef4444', bg:'#fef2f2', border:'#fecaca', grad:'linear-gradient(135deg,#ef4444,#dc2626)' },
];

const STEPS = [
  { id:1, label:'Photos',   icon:'📸', color:'#7c3aed', bg:'#f5f3ff', grad:'linear-gradient(135deg,#7c3aed,#6366f1)' },
  { id:2, label:'Location', icon:'📍', color:'#2563eb', bg:'#eff6ff', grad:'linear-gradient(135deg,#2563eb,#6366f1)' },
  { id:3, label:'Details',  icon:'📝', color:'#059669', bg:'#f0fdf4', grad:'linear-gradient(135deg,#059669,#10b981)' },
];

function StepBar({ current }) {
  return (
    <div style={{ marginBottom:'2rem' }}>
      <div style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 1rem' }}>
        {/* Background track */}
        <div style={{
          position:'absolute', left:'2rem', right:'2rem', top:'50%',
          transform:'translateY(-50%)', height:'3px', background:'#e2e8f0', borderRadius:'9999px',
        }} />
        {/* Progress fill */}
        <div style={{
          position:'absolute', left:'2rem', top:'50%', transform:'translateY(-50%)',
          height:'3px', borderRadius:'9999px',
          background:'linear-gradient(90deg, #7c3aed, #6366f1)',
          transition:'width 0.5s ease',
          width:`calc(${((current - 1) / (STEPS.length - 1)) * 100}% - 2rem)`,
          boxShadow:'0 2px 8px rgba(99,102,241,0.4)',
        }} />
        {/* Step circles */}
        {STEPS.map(({ id, icon, grad }) => {
          const done   = id < current;
          const active = id === current;
          return (
            <div key={id} style={{ position:'relative', zIndex:10, display:'flex', flexDirection:'column', alignItems:'center', gap:'0.375rem' }}>
              <div style={{
                width:'2.75rem', height:'2.75rem', borderRadius:'9999px',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.9375rem', fontWeight:800,
                background: done || active ? grad : 'white',
                color: done || active ? 'white' : '#94a3b8',
                border: done || active ? 'none' : '2px solid #e2e8f0',
                boxShadow: active ? `0 4px 16px rgba(99,102,241,0.4)` : done ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                transition:'all 0.3s ease',
              }}>
                {done ? '✓' : active ? icon : id}
              </div>
            </div>
          );
        })}
      </div>
      {/* Labels */}
      <div style={{ display:'flex', justifyContent:'space-between', padding:'0.5rem 1rem 0' }}>
        {STEPS.map(({ id, label, color }) => (
          <span key={id} style={{
            fontSize:'0.7rem', fontWeight:700, textTransform:'uppercase',
            letterSpacing:'0.05em', color: id === current ? color : id < current ? '#6366f1' : '#94a3b8',
            transition:'color 0.3s',
          }}>{label}</span>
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
    lat:'', lng:'', address:'',
    title:'', description:'',
    category:'pothole', priority:'low',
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

  const currentStep = STEPS.find(s => s.id === step);

  if (success) return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <div className="animate-scale-in" style={{ textAlign:'center' }}>
        <div style={{
          width:'6rem', height:'6rem',
          background:'linear-gradient(135deg,#10b981,#059669)',
          borderRadius:'9999px', display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:'3rem', margin:'0 auto 1.5rem',
          boxShadow:'0 8px 24px rgba(16,185,129,0.4)',
        }}>✅</div>
        <h2 style={{ fontSize:'1.75rem', fontWeight:900, color:'#1e293b', marginBottom:'0.5rem' }}>Issue Reported!</h2>
        <p style={{ color:'#64748b', fontSize:'1rem' }}>
          Thank you for helping improve our city. Redirecting…
        </p>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc', padding:'2.5rem 1rem' }}>
      <div style={{ maxWidth:'36rem', margin:'0 auto' }}>

        {/* Header */}
        <div className="animate-fade-in-down" style={{ textAlign:'center', marginBottom:'1.75rem' }}>
          <div style={{
            display:'inline-flex', alignItems:'center', gap:'0.5rem',
            background:'linear-gradient(135deg,#6366f1,#7c3aed)',
            color:'white', fontSize:'0.75rem', fontWeight:700,
            padding:'0.375rem 1rem', borderRadius:'9999px', marginBottom:'0.875rem',
            boxShadow:'0 4px 12px rgba(99,102,241,0.35)',
          }}>
            🏙️ FixMyCity — Civic Report
          </div>
          <h1 style={{ fontSize:'2rem', fontWeight:900, color:'#1e293b', marginBottom:'0.375rem' }}>
            Report an Issue
          </h1>
          <p style={{ color:'#64748b', fontSize:'0.9rem' }}>Complete all 3 steps to submit your civic report</p>
        </div>

        {/* Card */}
        <div className="animate-fade-in-up" style={{
          background:'white', borderRadius:'1.5rem',
          boxShadow:'0 8px 32px rgba(99,102,241,0.1), 0 2px 8px rgba(0,0,0,0.06)',
          border:'1px solid #f1f5f9', padding:'2rem',
        }}>
          <StepBar current={step} />

          {/* STEP THEME BAR */}
          <div style={{
            background: currentStep?.bg,
            borderRadius:'0.875rem',
            padding:'0.75rem 1rem',
            marginBottom:'1.5rem',
            display:'flex', alignItems:'center', gap:'0.5rem',
            border:`1px solid ${currentStep?.color}20`,
          }}>
            <span style={{ fontSize:'1.25rem' }}>{currentStep?.icon}</span>
            <div>
              <p style={{ fontSize:'0.875rem', fontWeight:700, color:currentStep?.color, margin:0 }}>
                Step {step}: {currentStep?.label}
              </p>
              <p style={{ fontSize:'0.72rem', color:'#64748b', margin:0 }}>
                {step === 1 ? 'Upload up to 3 photos of the issue'
                 : step === 2 ? 'Tell us where the issue is located'
                 : 'Describe the issue in detail'}
              </p>
            </div>
          </div>

          {/* ── STEP 1: Images ────────────────────────────────────────────── */}
          {step === 1 && (
            <div className="animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              {imageFiles.length < 3 && (
                <div
                  onDrop={(e) => { e.preventDefault(); setDragOver(false); handleImages(e.dataTransfer.files); }}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => document.getElementById('img-upload').click()}
                  style={{
                    border: `2px dashed ${dragOver ? '#6366f1' : '#c7d2fe'}`,
                    borderRadius:'1rem', padding:'2.5rem 1rem',
                    textAlign:'center', cursor:'pointer',
                    background: dragOver ? '#eef2ff' : '#fafafa',
                    transition:'all 0.2s ease',
                  }}
                >
                  <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>📸</div>
                  <p style={{ fontWeight:700, color:'#475569', marginBottom:'0.25rem', fontSize:'0.9375rem' }}>
                    Click or drag images here
                  </p>
                  <p style={{ fontSize:'0.75rem', color:'#94a3b8' }}>
                    JPEG, PNG, WebP · max 5MB · {3 - imageFiles.length} more allowed
                  </p>
                  <input id="img-upload" type="file" accept="image/jpeg,image/png,image/webp"
                    multiple style={{ display:'none' }} onChange={(e) => handleImages(e.target.files)} />
                </div>
              )}
              {previews.length > 0 && (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'0.75rem' }}>
                  {previews.map((src, i) => (
                    <div key={i} style={{
                      position:'relative', borderRadius:'0.875rem', overflow:'hidden',
                      border:'2px solid #e2e8f0', aspectRatio:'1',
                    }}>
                      <img src={src} alt={`Preview ${i+1}`} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      <button type="button" onClick={() => removeImage(i)} style={{
                        position:'absolute', top:'0.375rem', right:'0.375rem',
                        width:'1.5rem', height:'1.5rem',
                        background:'#ef4444', color:'white', border:'none',
                        borderRadius:'9999px', fontSize:'0.7rem', cursor:'pointer',
                        display:'flex', alignItems:'center', justifyContent:'center', fontWeight:900,
                        boxShadow:'0 2px 6px rgba(239,68,68,0.4)',
                      }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── STEP 2: Location ──────────────────────────────────────────── */}
          {step === 2 && (
            <div className="animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              <button type="button" onClick={detectLocation} disabled={gpsLoading}
                className="btn-primary" style={{ width:'100%', padding:'0.875rem', fontSize:'0.9375rem' }}>
                {gpsLoading ? (
                  <>
                    <svg className="animate-spin" style={{ width:'1rem', height:'1rem' }} viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    Detecting location…
                  </>
                ) : '📍 Detect My Location via GPS'}
              </button>

              {gpsError && (
                <div style={{
                  background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626',
                  padding:'0.75rem 1rem', borderRadius:'0.875rem', fontSize:'0.875rem',
                }}>⚠️ {gpsError}</div>
              )}

              {form.lat && form.lng && (
                <div style={{
                  display:'flex', alignItems:'center', gap:'0.75rem',
                  background:'#f0fdf4', border:'2px solid #bbf7d0',
                  padding:'0.875rem 1rem', borderRadius:'0.875rem',
                }}>
                  <span style={{
                    width:'2rem', height:'2rem', borderRadius:'9999px',
                    background:'linear-gradient(135deg,#10b981,#059669)',
                    color:'white', display:'flex', alignItems:'center', justifyContent:'center',
                    fontWeight:900, fontSize:'0.875rem', flexShrink:0,
                  }}>✓</span>
                  <div>
                    <p style={{ fontSize:'0.8rem', fontWeight:700, color:'#15803d', margin:0 }}>GPS coordinates detected</p>
                    <p style={{ fontSize:'0.75rem', fontFamily:'monospace', color:'#16a34a', margin:0 }}>{form.lat}, {form.lng}</p>
                  </div>
                </div>
              )}

              <div style={{ borderTop:'1px solid #f1f5f9', paddingTop:'1rem' }}>
                <label className="label" htmlFor="address">
                  Address / Landmark <span style={{ color:'#94a3b8', fontWeight:400, fontSize:'0.7rem', textTransform:'none' }}>(optional)</span>
                </label>
                <input id="address" name="address" type="text" className="input-field"
                  placeholder="e.g. Near City Mall, MG Road, Ranchi"
                  value={form.address} onChange={handleChange} />
              </div>
            </div>
          )}

          {/* ── STEP 3: Details ───────────────────────────────────────────── */}
          {step === 3 && (
            <form onSubmit={handleSubmit} className="animate-fade-in" style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
              {submitError && (
                <div style={{
                  background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626',
                  padding:'0.75rem 1rem', borderRadius:'0.875rem', fontSize:'0.875rem',
                }}>⚠️ {submitError}</div>
              )}

              <div>
                <label className="label" htmlFor="title">Title</label>
                <input id="title" name="title" type="text" required minLength={5}
                  className="input-field" placeholder="e.g. Large pothole near Main Street intersection"
                  value={form.title} onChange={handleChange} />
              </div>

              <div>
                <label className="label" htmlFor="description">Description</label>
                <textarea id="description" name="description" required minLength={10} rows={3}
                  className="input-field" style={{ resize:'none' }}
                  placeholder="Describe the issue — exact location, severity, how long it's been there…"
                  value={form.description} onChange={handleChange} />
              </div>

              {/* Category grid */}
              <div>
                <label className="label">Category</label>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'0.5rem' }}>
                  {CATEGORIES.map(({ value, label, icon, color, bg, border }) => {
                    const active = form.category === value;
                    return (
                      <button key={value} type="button"
                        onClick={() => setForm(f => ({ ...f, category: value }))}
                        style={{
                          padding:'0.625rem 0.375rem', borderRadius:'0.75rem',
                          background: active ? bg : 'white',
                          border: `2px solid ${active ? color : '#e2e8f0'}`,
                          color: active ? color : '#64748b',
                          cursor:'pointer', transition:'all 0.2s',
                          display:'flex', flexDirection:'column', alignItems:'center', gap:'0.25rem',
                          boxShadow: active ? `0 4px 12px ${color}30` : 'none',
                          transform: active ? 'scale(1.05)' : 'scale(1)',
                        }}
                      >
                        <span style={{ fontSize:'1.25rem' }}>{icon}</span>
                        <span style={{ fontSize:'0.6rem', fontWeight:700 }}>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Priority radio cards */}
              <div>
                <label className="label">Priority</label>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:'0.625rem' }}>
                  {PRIORITIES.map(({ value, label, icon, color, bg, border, grad }) => {
                    const active = form.priority === value;
                    return (
                      <label key={value} style={{
                        display:'flex', alignItems:'center', justifyContent:'center', gap:'0.375rem',
                        padding:'0.75rem 0.5rem', borderRadius:'0.875rem', cursor:'pointer',
                        background: active ? grad : 'white',
                        border: `2px solid ${active ? 'transparent' : border}`,
                        color: active ? 'white' : color,
                        fontWeight:700, fontSize:'0.8rem',
                        boxShadow: active ? `0 4px 12px ${color}40` : 'none',
                        transform: active ? 'scale(1.03)' : 'scale(1)',
                        transition:'all 0.2s ease',
                      }}>
                        <input type="radio" name="priority" value={value}
                          style={{ display:'none' }}
                          checked={form.priority === value} onChange={handleChange} />
                        {icon} {label}
                      </label>
                    );
                  })}
                </div>
              </div>

              <button type="submit" disabled={submitLoading}
                className="btn-accent" style={{ width:'100%', padding:'0.875rem', fontSize:'1rem', marginTop:'0.25rem' }}>
                {submitLoading ? (
                  <>
                    <svg className="animate-spin" style={{ width:'1rem', height:'1rem' }} viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                    Submitting Report…
                  </>
                ) : '🚀 Submit Issue Report'}
              </button>
            </form>
          )}

          {/* Nav */}
          <div style={{
            display:'flex', justifyContent:'space-between',
            marginTop:'1.5rem', paddingTop:'1.25rem',
            borderTop:'1px solid #f1f5f9',
          }}>
            <button type="button" onClick={() => setStep(s => s - 1)}
              disabled={step === 1} className="btn-secondary"
              style={{ fontSize:'0.875rem', opacity: step === 1 ? 0.3 : 1 }}>
              ← Back
            </button>
            {step < 3 && (
              <button type="button" onClick={() => setStep(s => s + 1)}
                className="btn-primary" style={{ fontSize:'0.875rem', padding:'0.5rem 1.5rem' }}>
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

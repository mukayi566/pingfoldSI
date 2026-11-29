// ============================================================
// PostServiceModal – Youth posts their own service (DistroKid)
// 3-step wizard: Who are you → Your service → Pricing & hours
// ============================================================
import React, { useState } from 'react';
import { X, ArrowRight, ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import type { ServicePost, CertificateStatus } from '../types';

interface PostServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: (post: Partial<ServicePost>) => void;
}

type Step = 1 | 2 | 3 | 4; // 4 = success

const SERVICE_CATEGORIES = [
  { id: 'cleaning',   label: '🧹 Cleaning',         placeholder: 'e.g. House Cleaning – Kabulonga' },
  { id: 'laundry',    label: '🧺 Laundry & Ironing', placeholder: 'e.g. Laundry & Ironing Service' },
  { id: 'hair',       label: '✂️ Hair & Beauty',     placeholder: 'e.g. Hair Braiding – Chelston' },
  { id: 'gardening',  label: '🌱 Gardening',         placeholder: 'e.g. Lawn Care & Gardening' },
  { id: 'cooking',    label: '🍳 Cooking & Catering', placeholder: 'e.g. Home Cooking & Catering' },
  { id: 'delivery',   label: '📦 Delivery & Errands', placeholder: 'e.g. Bicycle Delivery – Mtendere' },
  { id: 'security',   label: '🛡️ Security',          placeholder: 'e.g. Night Guard – Residential' },
  { id: 'fundi',      label: '🔧 Fundi & Repairs',   placeholder: 'e.g. Plumbing & Tiling Repairs' },
  { id: 'tutoring',   label: '📚 Tutoring',          placeholder: 'e.g. Maths & Science Tutor' },
  { id: 'other',      label: '✨ Other',              placeholder: 'e.g. Photography, Painting…' },
];

const LOCATIONS = [
  'Kabulonga, Lusaka', 'Chelston, Lusaka', 'Woodlands, Lusaka', 'Mtendere, Lusaka',
  'Libala, Lusaka', 'Kabwata, Lusaka', 'Chilenje, Lusaka', 'Ibex Hill, Lusaka',
  'Kitwe, Copperbelt', 'Ndola, Copperbelt', 'Livingstone', 'Kabwe', 'Other',
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const PRICE_PERIODS = [
  { value: 'per_session', label: 'Per session / job' },
  { value: 'per_hour',    label: 'Per hour' },
  { value: 'per_day',     label: 'Per day' },
  { value: 'per_kg',      label: 'Per kg (laundry)' },
  { value: 'negotiable',  label: 'Negotiable' },
];

const inputStyle: React.CSSProperties = {
  width: '100%',
  border: '1px solid var(--pf-border)',
  borderRadius: 8,
  padding: '9px 12px',
  background: 'var(--pf-surface-2)',
  fontSize: '0.875rem',
};

export function PostServiceModal({ isOpen, onClose, onComplete }: PostServiceModalProps) {
  const [step, setStep] = useState<Step>(1);

  // Step 1 — Who are you
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [certStatus, setCertStatus] = useState<CertificateStatus>('none');
  const [tagAlongOpen, setTagAlongOpen] = useState(false);

  // Step 2 — Your service
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');

  // Step 3 — Pricing & hours
  const [priceMin, setPriceMin] = useState('');
  const [priceMax, setPriceMax] = useState('');
  const [pricePer, setPricePer] = useState('per_session');
  const [availability, setAvailability] = useState<string[]>([]);

  if (!isOpen) return null;

  const selectedCat = SERVICE_CATEGORIES.find((c) => c.id === category);

  function toggleDay(d: string) {
    setAvailability((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]);
  }

  function next() {
    if (step < 3) setStep((s) => (s + 1) as Step);
    else submit();
  }

  function back() {
    if (step > 1) setStep((s) => (s - 1) as Step);
  }

  function submit() {
    const post: Partial<ServicePost> = {
      workerName: name,
      certificateStatus: certStatus,
      tagAlongMentorName: tagAlongOpen ? '(looking for a mentor)' : undefined,
      title: title || selectedCat?.placeholder || '',
      category,
      description,
      location: { city: location.split(',')[1]?.trim() || location, province: 'Lusaka Province' },
      priceMin: Number(priceMin) || 0,
      priceMax: Number(priceMax) || Number(priceMin) || 0,
      pricePer: pricePer as ServicePost['pricePer'],
      currency: 'ZMW',
      availability,
      illustrative: true,
      postedAt: new Date().toISOString().slice(0, 10),
    };
    setStep(4);
    setTimeout(() => {
      onComplete?.(post);
    }, 100);
  }

  const canNext = (() => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return category && title.trim().length > 0 && location;
    if (step === 3) return priceMin && availability.length > 0;
    return true;
  })();

  const stepLabels = ['About You', 'Your Service', 'Price & Hours'];

  return (
    <div className="opp-detail-overlay" onClick={step === 4 ? onClose : undefined} style={{ zIndex: 700 }}>
      <div className="card signup-modal-card post-svc-modal" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="opp-detail-close" style={{ position: 'absolute', top: 16, right: 16 }} aria-label="Close">
          <X style={{ width: 16, height: 16 }} />
        </button>

        {step !== 4 ? (
          <>
            {/* Step indicator */}
            <div style={{ marginBottom: 20 }}>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--pf-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Post Your Service
              </span>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--pf-navy)', marginTop: 4 }}>
                Step {step}: {stepLabels[step - 1]}
              </h2>
              {/* Progress pills */}
              <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    style={{
                      flex: 1, height: 4, borderRadius: 99,
                      background: s <= step ? 'var(--pf-blue)' : 'var(--pf-border)',
                      transition: 'background 0.3s',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* ── STEP 1: About you ── */}
            {step === 1 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>Your Name *</label>
                  <input style={inputStyle} placeholder="e.g. Chanda Mwewa" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>WhatsApp / Phone</label>
                  <input style={inputStyle} type="tel" placeholder="+260 97X XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Certificate Status</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    {(['none', 'in_progress', 'certified'] as CertificateStatus[]).map((v) => (
                      <button
                        key={v}
                        type="button"
                        className={`btn ${certStatus === v ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.72rem', padding: '8px 4px', flexDirection: 'column', gap: 3 }}
                        onClick={() => setCertStatus(v)}
                      >
                        <span>{v === 'none' ? '🌱' : v === 'in_progress' ? '📖' : '🎓'}</span>
                        <span>{v === 'none' ? 'None yet' : v === 'in_progress' ? 'Studying' : 'Certified'}</span>
                      </button>
                    ))}
                  </div>
                  {certStatus === 'none' && (
                    <p style={{ fontSize: '0.72rem', color: 'var(--pf-blue)', marginTop: 6 }}>
                      💡 No certificate? You can take a free course to earn a profile badge!
                    </p>
                  )}
                </div>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '0.8125rem', fontWeight: 600, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={tagAlongOpen}
                      onChange={(e) => setTagAlongOpen(e.target.checked)}
                      style={{ width: 16, height: 16 }}
                    />
                    I'd like a certified worker to Tag Along with me (mentor)
                  </label>
                  {tagAlongOpen && (
                    <p style={{ fontSize: '0.72rem', color: 'var(--pf-text-secondary)', marginTop: 4 }}>
                      We'll match you with an experienced certified worker in your category. You'll go on jobs together and earn stars.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ── STEP 2: Your service ── */}
            {step === 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>What service do you offer? *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {SERVICE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        className={`btn ${category === cat.id ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.75rem', padding: '8px 10px', justifyContent: 'flex-start', gap: 6 }}
                        onClick={() => {
                          setCategory(cat.id);
                          if (!title) setTitle(cat.placeholder);
                        }}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>Listing Title *</label>
                  <input
                    style={inputStyle}
                    placeholder={selectedCat?.placeholder || 'e.g. House Cleaning – Kabulonga'}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>Describe your service *</label>
                  <textarea
                    style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
                    placeholder="What do you offer? What makes you reliable? Any special skills?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>Your Location *</label>
                  <select style={inputStyle} value={location} onChange={(e) => setLocation(e.target.value)}>
                    <option value="">Select location…</option>
                    {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* ── STEP 3: Pricing & hours ── */}
            {step === 3 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>Pricing (ZMW) *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: 'var(--pf-text-secondary)' }}>From (K)</label>
                      <input style={inputStyle} type="number" min="0" placeholder="150" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: 'var(--pf-text-secondary)' }}>To (K) – optional</label>
                      <input style={inputStyle} type="number" min="0" placeholder="350" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} />
                    </div>
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>Price per</label>
                  <select style={inputStyle} value={pricePer} onChange={(e) => setPricePer(e.target.value)}>
                    {PRICE_PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>When are you available? *</label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {DAYS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={`btn ${availability.includes(d) ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ padding: '6px 12px', fontSize: '0.8rem', minWidth: 50 }}
                        onClick={() => toggleDay(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ background: 'var(--pf-surface-2)', borderRadius: 10, padding: '10px 14px', fontSize: '0.8rem', color: 'var(--pf-text-secondary)' }}>
                  <Sparkles style={{ width: 14, height: 14, display: 'inline', marginRight: 4, color: 'var(--pf-blue)' }} />
                  Your listing will be shown to people <strong>nearest to you first</strong>, then expanded to your city and beyond if no match is found nearby.
                </div>
              </div>
            )}

            {/* Navigation */}
            <div style={{ display: 'flex', gap: 10, marginTop: 24, justifyContent: 'space-between' }}>
              <button type="button" className="btn btn-secondary" onClick={step === 1 ? onClose : back}>
                {step === 1 ? 'Cancel' : <><ArrowLeft style={{ width: 14, height: 14 }} /> Back</>}
              </button>
              <button type="button" className="btn btn-primary" onClick={next} disabled={!canNext}>
                {step < 3 ? <>Next <ArrowRight style={{ width: 14, height: 14 }} /></> : <>Post My Service <Sparkles style={{ width: 14, height: 14 }} /></>}
              </button>
            </div>
          </>
        ) : (
          /* ── SUCCESS ── */
          <div style={{ textAlign: 'center', padding: '32px 16px' }}>
            <CheckCircle2 style={{ width: 52, height: 52, color: 'var(--pf-success, #22c55e)', margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>Service Posted! 🎉</h2>
            <p style={{ color: 'var(--pf-text-secondary)', fontSize: '0.875rem', marginBottom: 16 }}>
              Your listing is live. People nearest to you will see it first. As your star rating grows, your listing ranks higher.
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--pf-blue)', fontWeight: 600 }}>
              💡 Tip: Take a free micro-course to earn a verified badge and attract more clients!
            </p>
            <button className="btn btn-primary" style={{ marginTop: 20, justifyContent: 'center' }} onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}


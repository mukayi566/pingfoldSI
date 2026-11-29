// ============================================================
// SignUpModal – Job Seeker / Employer Registration Modal
// ============================================================
import React, { useState } from 'react';
import { User, Building, Sparkles, CheckCircle2, ArrowRight, X } from 'lucide-react';
import type { UserRole, OpportunityProfile } from '../types';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: (profile: OpportunityProfile) => void;
  initialRole?: UserRole;
}

export function SignUpModal({ isOpen, onClose, onComplete, initialRole = 'job_seeker' }: SignUpModalProps) {
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('Lusaka, Zambia');
  const [skills, setSkills] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tpin, setTpin] = useState('');
  const [tpinError, setTpinError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isEmployer = role === 'employer' || role === 'both';

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // TPIN validation for employers
    if (isEmployer) {
      if (!tpin.trim()) {
        setTpinError('TPIN is required for employers. Apply at zra.org.zm');
        return;
      }
      if (!/^\d{10}$/.test(tpin.trim())) {
        setTpinError('TPIN must be exactly 10 digits (numbers only).');
        return;
      }
    }
    setTpinError('');

    const newProfile: OpportunityProfile = {
      id: `prof-${Date.now()}`,
      role,
      name: name.trim() || (role === 'employer' ? companyName : 'Registered User'),
      email: email.trim(),
      phone: phone.trim() || undefined,
      companyName: companyName.trim() || undefined,
      tpin: isEmployer ? tpin.trim() : undefined,
      location,
      skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
      createdAt: new Date(),
    };

    setSubmitted(true);
    setTimeout(() => {
      onComplete?.(newProfile);
      setSubmitted(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="opp-detail-overlay" onClick={onClose} style={{ zIndex: 600 }}>
      <div
        className="card signup-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="opp-detail-close"
          style={{ position: 'absolute', top: 16, right: 16 }}
          aria-label="Close"
        >
          <X style={{ width: 16, height: 16 }} />
        </button>

        {submitted ? (
          <div style={{ textAlign: 'center', padding: '32px 16px' }}>
            <CheckCircle2 style={{ width: 48, height: 48, color: 'var(--pf-success)', margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 8 }}>
              Welcome to PingFold!
            </h2>
            <p style={{ color: 'var(--pf-text-secondary)', fontSize: '0.9rem' }}>
              Your profile has been created as <strong>{role === 'job_seeker' ? 'Job Seeker' : role === 'employer' ? 'Employer' : 'Both'}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 20 }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--pf-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Join PingFold Opportunities
              </span>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--pf-navy)', marginTop: 4 }}>
                Create your account
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--pf-text-secondary)', marginTop: 4 }}>
                Find piece work, jobs and tenders, or hire workers across Zambia.
              </p>
            </div>

            {/* Role selector */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 8 }}>
                I want to:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setRole('job_seeker')}
                  className={`btn ${role === 'job_seeker' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.75rem', padding: '10px 6px', flexDirection: 'column', gap: 4 }}
                >
                  <User style={{ width: 16, height: 16 }} />
                  <span>Find Work</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('employer')}
                  className={`btn ${role === 'employer' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.75rem', padding: '10px 6px', flexDirection: 'column', gap: 4 }}
                >
                  <Building style={{ width: 16, height: 16 }} />
                  <span>Hire Talent</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('both')}
                  className={`btn ${role === 'both' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: '0.75rem', padding: '10px 6px', flexDirection: 'column', gap: 4 }}
                >
                  <Sparkles style={{ width: 16, height: 16 }} />
                  <span>Both</span>
                </button>
              </div>
            </div>

            {/* Fields */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {role !== 'job_seeker' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                    Company or Organisation Name
                  </label>
                  <input
                    type="text"
                    className="opp-input-field"
                    style={{
                      width: '100%',
                      border: '1px solid var(--pf-border)',
                      borderRadius: 8,
                      padding: '8px 12px',
                      background: 'var(--pf-surface-2)',
                    }}
                    placeholder="e.g. CleanStar Domestic Services"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  className="opp-input-field"
                  style={{
                    width: '100%',
                    border: '1px solid var(--pf-border)',
                    borderRadius: 8,
                    padding: '8px 12px',
                    background: 'var(--pf-surface-2)',
                  }}
                  placeholder="e.g. Chanda Mwewa"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  className="opp-input-field"
                  style={{
                    width: '100%',
                    border: '1px solid var(--pf-border)',
                    borderRadius: 8,
                    padding: '8px 12px',
                    background: 'var(--pf-surface-2)',
                  }}
                  placeholder="chanda@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                  Mobile Number (WhatsApp/Call)
                </label>
                <input
                  type="tel"
                  className="opp-input-field"
                  style={{
                    width: '100%',
                    border: '1px solid var(--pf-border)',
                    borderRadius: 8,
                    padding: '8px 12px',
                    background: 'var(--pf-surface-2)',
                  }}
                  placeholder="+260 97X XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              {/* TPIN field — employers / both only */}
              {isEmployer && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                    TPIN{' '}
                    <span style={{ color: 'var(--pf-danger, #e53e3e)', marginLeft: 2 }}>*</span>
                    <span style={{ fontWeight: 400, color: 'var(--pf-text-secondary)', marginLeft: 6, fontSize: '0.75rem' }}>
                      Tax Payer ID from ZRA
                    </span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    className="opp-input-field"
                    style={{
                      width: '100%',
                      border: `1px solid ${tpinError ? 'var(--pf-danger, #e53e3e)' : 'var(--pf-border)'}`,
                      borderRadius: 8,
                      padding: '8px 12px',
                      background: 'var(--pf-surface-2)',
                      fontFamily: 'monospace',
                      letterSpacing: '0.08em',
                    }}
                    placeholder="e.g. 1000000000"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    required
                    value={tpin}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setTpin(val);
                      if (tpinError) setTpinError('');
                    }}
                  />
                  {tpinError ? (
                    <span style={{ fontSize: '0.72rem', color: 'var(--pf-danger, #e53e3e)', marginTop: 3, display: 'block' }}>
                      {tpinError}
                    </span>
                  ) : (
                    <span style={{ fontSize: '0.72rem', color: 'var(--pf-text-secondary)', marginTop: 3, display: 'block' }}>
                      Your 10-digit TPIN issued by ZRA. Don't have one?{' '}
                      <a href="https://www.zra.org.zm" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--pf-blue)' }}>
                        Apply at zra.org.zm
                      </a>
                    </span>
                  )}
                </div>
              )}

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                  Location in Zambia
                </label>
                <select
                  className="opp-input-field"
                  style={{
                    width: '100%',
                    border: '1px solid var(--pf-border)',
                    borderRadius: 8,
                    padding: '8px 12px',
                    background: 'var(--pf-surface-2)',
                  }}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                >
                  <option value="Lusaka, Zambia">Lusaka</option>
                  <option value="Copperbelt (Kitwe/Ndola)">Copperbelt (Kitwe/Ndola)</option>
                  <option value="Kabwe, Central Province">Kabwe</option>
                  <option value="Livingstone, Southern Province">Livingstone</option>
                  <option value="Other / Remote">Other / Remote</option>
                </select>
              </div>

              {role !== 'employer' && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                    Skills or Services you offer
                  </label>
                  <input
                    type="text"
                    className="opp-input-field"
                    style={{
                      width: '100%',
                      border: '1px solid var(--pf-border)',
                      borderRadius: 8,
                      padding: '8px 12px',
                      background: 'var(--pf-surface-2)',
                    }}
                    placeholder="e.g. Cleaning, Laundry, Ironing, Cooking, Painting"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                  />
                  <span style={{ fontSize: '0.72rem', color: 'var(--pf-text-secondary)', marginTop: 2, display: 'block' }}>
                    Separate multiple skills with commas
                  </span>
                </div>
              )}
            </div>

            <div style={{ marginTop: 22, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Create Account
                <ArrowRight style={{ width: 14, height: 14 }} />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}


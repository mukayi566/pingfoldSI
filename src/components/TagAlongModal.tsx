// ============================================================
// TagAlongModal – Request or offer a Tag Along pairing
// Certified worker ↔ uncertified youth partnership
// ============================================================
import { useState } from 'react';
import { X, Users, Star, CheckCircle2, Award, ArrowRight } from 'lucide-react';

interface TagAlongModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'request' | 'offer'; // request = youth seeking mentor, offer = certified worker opening slots
}

const CATEGORIES = [
  '🧹 Cleaning', '🧺 Laundry & Ironing', '✂️ Hair & Beauty',
  '🌱 Gardening', '🍳 Cooking & Catering', '📦 Delivery',
  '🛡️ Security', '🔧 Fundi & Repairs', '📚 Tutoring',
];

// Illustrative available mentors (would come from API in production)
const ILLUSTRATIVE_MENTORS = [
  { id: 'm1', name: 'Mrs. Banda', category: '🧹 Cleaning', stars: 4.8, badge: '🟡 Trusted Pro', city: 'Lusaka', slots: 1 },
  { id: 'm2', name: 'Mr. Phiri', category: '🔧 Fundi & Repairs', stars: 4.5, badge: '🟡 Trusted Pro', city: 'Ndola', slots: 2 },
  { id: 'm3', name: 'Grace M.', category: '🍳 Cooking & Catering', stars: 5.0, badge: '🔴 Elite', city: 'Lusaka', slots: 1 },
  { id: 'm4', name: 'Bupe N.', category: '🌱 Gardening', stars: 4.9, badge: '🟡 Trusted Pro', city: 'Lusaka', slots: 1 },
];

export function TagAlongModal({ isOpen, onClose, mode = 'request' }: TagAlongModalProps) {
  const [view, setView] = useState<'intro' | 'browse' | 'confirm' | 'success'>('intro');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMentor, setSelectedMentor] = useState<typeof ILLUSTRATIVE_MENTORS[number] | null>(null);
  const [capacity, setCapacity] = useState(1);

  if (!isOpen) return null;

  const filteredMentors = selectedCategory
    ? ILLUSTRATIVE_MENTORS.filter((m) => m.category === selectedCategory)
    : ILLUSTRATIVE_MENTORS;

  function requestTagAlong(mentor: typeof ILLUSTRATIVE_MENTORS[number]) {
    setSelectedMentor(mentor);
    setView('confirm');
  }

  function confirm() {
    setView('success');
  }

  return (
    <div className="opp-detail-overlay" onClick={view === 'intro' ? onClose : undefined} style={{ zIndex: 700 }}>
      <div className="card signup-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
        <button onClick={onClose} className="opp-detail-close" style={{ position: 'absolute', top: 16, right: 16 }} aria-label="Close">
          <X style={{ width: 16, height: 16 }} />
        </button>

        {/* ── INTRO ── */}
        {view === 'intro' && (
          <div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--pf-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {mode === 'request' ? 'Find a Mentor' : 'Open Tag Along Slots'}
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--pf-navy)', marginTop: 4, marginBottom: 12 }}>
              🤝 Tag Along
            </h2>

            {mode === 'request' ? (
              <>
                <div className="tagalong-info-box">
                  <div className="tagalong-info-row">
                    <Users style={{ width: 20, height: 20, color: 'var(--pf-blue)', flexShrink: 0 }} />
                    <div>
                      <strong>What is Tag Along?</strong>
                      <p>A certified or experienced worker takes you along on their jobs. You learn on the job, help out, and earn a share of the pay plus stars on your profile.</p>
                    </div>
                  </div>
                  <div className="tagalong-info-row">
                    <Star style={{ width: 20, height: 20, color: '#f59e0b', flexShrink: 0 }} />
                    <div>
                      <strong>What you get</strong>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 16, fontSize: '0.85rem' }}>
                        <li>Real work experience with a mentor</li>
                        <li>+1 star on your profile per completed job</li>
                        <li>"🤝 Tag Along Verified" badge on your listings</li>
                        <li>A share of the payment</li>
                      </ul>
                    </div>
                  </div>
                  <div className="tagalong-info-row">
                    <Award style={{ width: 20, height: 20, color: '#16a34a', flexShrink: 0 }} />
                    <div>
                      <strong>What the mentor gets</strong>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 16, fontSize: '0.85rem' }}>
                        <li>+1 star for every mentee they guide</li>
                        <li>"🏆 Mentor" badge on their profile</li>
                        <li>An extra pair of hands on the job</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: 16 }}>
                  <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Filter by service category</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                    {CATEGORIES.slice(0, 6).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                        style={{ fontSize: '0.75rem', padding: '7px 8px', justifyContent: 'flex-start' }}
                        onClick={() => setSelectedCategory(selectedCategory === cat ? '' : cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 20 }} onClick={() => setView('browse')}>
                  Browse Available Mentors <ArrowRight style={{ width: 14, height: 14 }} />
                </button>
              </>
            ) : (
              /* Offer mode — certified worker opens slots */
              <>
                <p style={{ fontSize: '0.875rem', color: 'var(--pf-text-secondary)', marginBottom: 16 }}>
                  Open Tag Along slots so uncertified youth can apply to join you on jobs. You'll mentor them, they'll help you, and both of you earn stars.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>Service category</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ fontSize: '0.75rem', padding: '7px 8px', justifyContent: 'flex-start' }}
                          onClick={() => setSelectedCategory(selectedCategory === cat ? '' : cat)}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>How many tag alongs can you take? (max 2)</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {[1, 2].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`btn ${capacity === n ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ flex: 1, justifyContent: 'center' }}
                          onClick={() => setCapacity(n)}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 20 }}
                  onClick={() => setView('success')}
                  disabled={!selectedCategory}
                >
                  Open My Tag Along Slots <ArrowRight style={{ width: 14, height: 14 }} />
                </button>
              </>
            )}
          </div>
        )}

        {/* ── BROWSE MENTORS ── */}
        {view === 'browse' && (
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>Available Mentors</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--pf-text-secondary)', marginBottom: 16 }}>
              These are illustrative profiles. Real mentors will appear once workers join PingFold.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filteredMentors.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--pf-text-secondary)', padding: '20px 0' }}>No mentors found for that category yet. Try another.</p>
              ) : filteredMentors.map((mentor) => (
                <div key={mentor.id} className="tagalong-mentor-card">
                  <div className="tagalong-mentor-avatar">{mentor.name[0]}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{mentor.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--pf-text-secondary)' }}>
                      {mentor.category} · {mentor.city} · {mentor.badge}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} style={{ width: 11, height: 11, color: s <= Math.round(mentor.stars) ? '#f59e0b' : '#d1d5db', fill: s <= Math.round(mentor.stars) ? '#f59e0b' : 'none' }} />
                      ))}
                      <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{mentor.stars}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#16a34a', marginTop: 2 }}>{mentor.slots} slot{mentor.slots > 1 ? 's' : ''} open</div>
                  </div>
                  <button className="btn btn-primary" style={{ fontSize: '0.78rem', padding: '7px 14px' }} onClick={() => requestTagAlong(mentor)}>
                    Request
                  </button>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={() => setView('intro')}>
              ← Back
            </button>
          </div>
        )}

        {/* ── CONFIRM ── */}
        {view === 'confirm' && selectedMentor && (
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>Confirm Tag Along Request</h2>
            <div className="tagalong-mentor-card" style={{ marginBottom: 16 }}>
              <div className="tagalong-mentor-avatar">{selectedMentor.name[0]}</div>
              <div>
                <div style={{ fontWeight: 700 }}>{selectedMentor.name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--pf-text-secondary)' }}>{selectedMentor.category} · {selectedMentor.city}</div>
                <div style={{ fontSize: '0.78rem', color: '#16a34a' }}>{selectedMentor.slots} slot open</div>
              </div>
            </div>
            <div style={{ background: 'var(--pf-surface-2)', borderRadius: 10, padding: '12px 14px', fontSize: '0.82rem', color: 'var(--pf-text-secondary)', marginBottom: 20 }}>
              By requesting, you agree to show up on time, follow the mentor's lead, and behave professionally. The mentor earns stars for guiding you; you earn stars for helping.
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" onClick={() => setView('browse')}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={confirm}>
                Send Request <ArrowRight style={{ width: 14, height: 14 }} />
              </button>
            </div>
          </div>
        )}

        {/* ── SUCCESS ── */}
        {view === 'success' && (
          <div style={{ textAlign: 'center', padding: '24px 8px' }}>
            <CheckCircle2 style={{ width: 52, height: 52, color: 'var(--pf-success, #22c55e)', margin: '0 auto 12px' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
              {mode === 'request' ? 'Request Sent! 🎉' : 'Slots Opened! 🎉'}
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--pf-text-secondary)', marginBottom: 20 }}>
              {mode === 'request'
                ? `Your Tag Along request has been sent to ${selectedMentor?.name || 'your mentor'}. They'll confirm and you'll be notified. Once active, your profile will show the "🤝 Tag Along" badge.`
                : `You now have ${capacity} Tag Along slot${capacity > 1 ? 's' : ''} open in ${selectedCategory}. Youth in your area will be able to request to join you on jobs.`}
            </p>
            <button className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={onClose}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
}


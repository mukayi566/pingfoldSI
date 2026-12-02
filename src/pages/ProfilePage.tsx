// ============================================================
// PingFold – Profile Page (Users, Businesses & Companies)
// View/edit your own profile or inspect any worker, business,
// or company profile in the directory.
// ============================================================
import { useState, useEffect } from 'react';
import {
  User, Building2, MapPin, Star, ShieldCheck, Award, Mail, Phone, Globe,
  Edit3, Save, X, MessageSquare, Users, BookOpen, PlusCircle, ArrowLeft, Sparkles,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { BADGE_LABELS, getBadge, type CertificateStatus, type OpportunityProfile, type UserRole, type WorkerBadge } from '../types';
import { SignUpModal } from '../components/SignUpModal';
import { MicroCourseSheet } from '../components/MicroCourseSheet';
import { PostServiceModal } from '../components/PostServiceModal';
import { TagAlongModal } from '../components/TagAlongModal';

const ROLE_LABEL: Record<UserRole, string> = {
  job_seeker: 'Individual / Worker',
  employer: 'Business / Company',
  both: 'Individual & Business',
};

const CERT_LABEL: Record<CertificateStatus, { label: string; color: string }> = {
  none: { label: 'No Certificate Yet', color: '#6b7280' },
  in_progress: { label: 'Studying', color: '#f59e0b' },
  certified: { label: 'Certified ✓', color: '#16a34a' },
};

export function ProfilePage() {
  const { state, dispatch, openBrowser, openProfile } = useApp();
  const { currentProfile, profilesDirectory, viewingProfileId } = state;

  const activeProfile =
    profilesDirectory.find((p) => p.id === (viewingProfileId || currentProfile.id)) ||
    currentProfile;

  const isOwnProfile = activeProfile.id === currentProfile.id;

  const [isEditing, setIsEditing] = useState(false);
  const [directoryFilter, setDirectoryFilter] = useState<'all' | 'individual' | 'business'>('all');
  const [modalOpen, setModalOpen] = useState<'signup' | 'courses' | 'post_service' | 'tag_along' | null>(null);

  // Edit form state
  const [role, setRole] = useState<UserRole>(activeProfile.role);
  const [name, setName] = useState(activeProfile.name);
  const [companyName, setCompanyName] = useState(activeProfile.companyName || '');
  const [tpin, setTpin] = useState(activeProfile.tpin || '');
  const [tpinError, setTpinError] = useState('');
  const [email, setEmail] = useState(activeProfile.email);
  const [phone, setPhone] = useState(activeProfile.phone || '');
  const [website, setWebsite] = useState(activeProfile.website || '');
  const [location, setLocation] = useState(activeProfile.location || 'Lusaka, Zambia');
  const [bio, setBio] = useState(activeProfile.bio || '');
  const [skillsText, setSkillsText] = useState((activeProfile.skills || []).join(', '));
  const [certStatus, setCertStatus] = useState<CertificateStatus>(activeProfile.certificateStatus || 'none');
  const [tagAlongOpen, setTagAlongOpen] = useState(Boolean(activeProfile.tagAlongOpen));

  useEffect(() => {
    setIsEditing(false);
    setRole(activeProfile.role);
    setName(activeProfile.name);
    setCompanyName(activeProfile.companyName || '');
    setTpin(activeProfile.tpin || '');
    setTpinError('');
    setEmail(activeProfile.email);
    setPhone(activeProfile.phone || '');
    setWebsite(activeProfile.website || '');
    setLocation(activeProfile.location || 'Lusaka, Zambia');
    setBio(activeProfile.bio || '');
    setSkillsText((activeProfile.skills || []).join(', '));
    setCertStatus(activeProfile.certificateStatus || 'none');
    setTagAlongOpen(Boolean(activeProfile.tagAlongOpen));
  }, [activeProfile.id]);

  const isEmployerRole = role === 'employer' || role === 'both';
  const badgeKey: WorkerBadge = activeProfile.badge || getBadge(activeProfile.stars ?? 0);
  const badgeLabel = BADGE_LABELS[badgeKey];
  const certInfo = CERT_LABEL[activeProfile.certificateStatus || 'none'];
  const displayName = activeProfile.companyName || activeProfile.name;

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (isEmployerRole && tpin.trim() && !/^\d{10}$/.test(tpin.trim())) {
      setTpinError('ZRA TPIN must be exactly 10 digits.');
      return;
    }
    setTpinError('');

    const updated: OpportunityProfile = {
      ...currentProfile,
      role,
      name: name.trim() || currentProfile.name,
      companyName: isEmployerRole ? companyName.trim() || undefined : undefined,
      tpin: isEmployerRole ? tpin.trim() || undefined : undefined,
      email: email.trim() || currentProfile.email,
      phone: phone.trim() || undefined,
      website: website.trim() || undefined,
      location: location.trim() || 'Lusaka, Zambia',
      bio: bio.trim() || undefined,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      certificateStatus: certStatus,
      tagAlongOpen,
    };

    dispatch({ type: 'SAVE_MY_PROFILE', profile: updated });
    setIsEditing(false);
  }

  function handleMessageProfile() {
    dispatch({
      type: 'OPEN_CHAT_WITH',
      thread: {
        id: `chat-${activeProfile.id}`,
        participantName: displayName,
        participantRole: `${ROLE_LABEL[activeProfile.role]}${activeProfile.tpin ? ' · ZRA TPIN Verified' : ''}`,
        location: activeProfile.location || 'Lusaka, Zambia',
        category: activeProfile.role === 'employer' ? 'job' : 'service',
        subjectTitle: `Direct message with ${displayName}`,
        verified: Boolean(activeProfile.tpin || activeProfile.certificateStatus === 'certified'),
      },
      initialPrompt: `Hello! You're now connected with ${displayName}. How can we work together?`,
    });
  }

  const filteredDirectory = profilesDirectory.filter((p) => {
    if (directoryFilter === 'individual') return p.role === 'job_seeker' || !p.companyName;
    if (directoryFilter === 'business') return p.role === 'employer' || p.role === 'both' || Boolean(p.companyName);
    return true;
  });

  return (
    <div className="profile-page">
      {/* Top Directory Switcher */}
      <div className="profile-directory-bar">
        <div className="profile-dir-left">
          <span className="profile-dir-label">Profiles Directory:</span>
          <div className="profile-dir-filters">
            {(['all', 'individual', 'business'] as const).map((f) => (
              <button
                key={f}
                type="button"
                className={`collab-pill ${directoryFilter === f ? 'active' : ''}`}
                style={{ padding: '4px 11px', fontSize: '0.74rem' }}
                onClick={() => setDirectoryFilter(f)}
              >
                {f === 'all' ? 'All' : f === 'individual' ? 'Individuals' : 'Businesses & Companies'}
              </button>
            ))}
          </div>
        </div>
        <div className="profile-dir-chips">
          {filteredDirectory.map((prof) => {
            const label = prof.id === currentProfile.id ? `Me (${prof.companyName || prof.name})` : (prof.companyName || prof.name);
            const selected = prof.id === activeProfile.id;
            return (
              <button
                key={prof.id}
                type="button"
                className={`profile-dir-chip ${selected ? 'active' : ''}`}
                onClick={() => openProfile(prof.id)}
              >
                {prof.companyName ? <Building2 style={{ width: 12, height: 12 }} /> : <User style={{ width: 12, height: 12 }} />}
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!isOwnProfile && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          style={{ marginBottom: 14, gap: 6 }}
          onClick={() => openProfile(currentProfile.id)}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} /> Back to My Profile
        </button>
      )}

      {/* Main Profile Card */}
      <section className="profile-hero-card">
        <div className="profile-hero-top">
          <div className={`profile-avatar ${activeProfile.companyName ? 'profile-avatar--biz' : ''}`}>
            {displayName[0].toUpperCase()}
          </div>

          <div className="profile-hero-info">
            <div className="profile-name-row">
              <h1 className="profile-name">{displayName}</h1>
              {activeProfile.tpin && (
                <span className="chat-verified-chip">
                  <ShieldCheck style={{ width: 12, height: 12 }} /> ZRA TPIN Verified
                </span>
              )}
              <span className="profile-role-pill">{ROLE_LABEL[activeProfile.role]}</span>
            </div>

            {activeProfile.companyName && activeProfile.name !== activeProfile.companyName && (
              <div className="profile-contact-person">Contact: {activeProfile.name}</div>
            )}

            <div className="profile-meta-row">
              <span className="profile-meta-item">
                <MapPin style={{ width: 13, height: 13 }} />
                {activeProfile.location || 'Lusaka, Zambia'}
              </span>
              <span className="profile-meta-item">
                <Star style={{ width: 13, height: 13, color: '#f59e0b', fill: '#f59e0b' }} />
                <strong>{(activeProfile.stars ?? 0).toFixed(1)}</strong>
                <span>({activeProfile.reviewCount ?? 0} reviews)</span>
              </span>
              <span className="svc-badge-pill">{badgeLabel}</span>
              <span
                className="svc-meta-chip"
                style={{ color: certInfo.color, borderColor: `${certInfo.color}40`, background: `${certInfo.color}12` }}
              >
                {certInfo.label}
              </span>
            </div>
          </div>

          <div className="profile-hero-actions">
            {isOwnProfile ? (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setIsEditing((v) => !v)}
                  style={{ gap: 6 }}
                >
                  {isEditing ? <X style={{ width: 14, height: 14 }} /> : <Edit3 style={{ width: 14, height: 14 }} />}
                  <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setModalOpen('signup');
                    openBrowser('https://www.zra.org.zm', 'ZRA TPIN Registration');
                  }}
                >
                  New Account / TPIN
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleMessageProfile}
                  style={{ gap: 6 }}
                >
                  <MessageSquare style={{ width: 14, height: 14 }} /> Message
                </button>
                {activeProfile.website && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openBrowser(activeProfile.website!, displayName)}
                    style={{ gap: 6 }}
                  >
                    <Globe style={{ width: 14, height: 14 }} /> Website
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Inline Edit Form */}
        {isOwnProfile && isEditing && (
          <form className="profile-edit-form" onSubmit={handleSave}>
            <h2 className="profile-section-title" style={{ marginBottom: 12 }}>Edit Your Profile</h2>
            <div className="profile-edit-grid">
              <div>
                <label className="profile-field-label">Account Type</label>
                <select className="collab-form-input" value={role} onChange={(e) => setRole(e.target.value as UserRole)}>
                  <option value="job_seeker">Individual / Worker</option>
                  <option value="employer">Business / Company</option>
                  <option value="both">Both (Individual & Business)</option>
                </select>
              </div>
              <div>
                <label className="profile-field-label">Full Name *</label>
                <input className="collab-form-input" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              {isEmployerRole && (
                <>
                  <div>
                    <label className="profile-field-label">Business / Company Name</label>
                    <input className="collab-form-input" placeholder="e.g. CleanStar Ltd" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                  </div>
                  <div>
                    <label className="profile-field-label">
                      ZRA TPIN (10 digits) ·{' '}
                      <a href="https://www.zra.org.zm" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--pf-blue)' }}>
                        Apply at zra.org.zm
                      </a>
                    </label>
                    <input
                      className="collab-form-input"
                      placeholder="1000000000"
                      maxLength={10}
                      value={tpin}
                      onChange={(e) => {
                        setTpin(e.target.value.replace(/\D/g, '').slice(0, 10));
                        setTpinError('');
                      }}
                    />
                    {tpinError && <span style={{ fontSize: '0.72rem', color: '#dc2626' }}>{tpinError}</span>}
                  </div>
                </>
              )}
              <div>
                <label className="profile-field-label">Email *</label>
                <input className="collab-form-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="profile-field-label">Phone / WhatsApp</label>
                <input className="collab-form-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="profile-field-label">Location</label>
                <input className="collab-form-input" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <div>
                <label className="profile-field-label">Website (optional)</label>
                <input className="collab-form-input" placeholder="https://..." value={website} onChange={(e) => setWebsite(e.target.value)} />
              </div>
              <div>
                <label className="profile-field-label">Certificate Status</label>
                <select className="collab-form-input" value={certStatus} onChange={(e) => setCertStatus(e.target.value as CertificateStatus)}>
                  <option value="none">No Certificate Yet</option>
                  <option value="in_progress">Studying</option>
                  <option value="certified">Certified ✓</option>
                </select>
              </div>
              <div>
                <label className="profile-field-label">Skills / Services (comma-separated)</label>
                <input className="collab-form-input" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <label className="profile-field-label">About / Bio</label>
              <textarea
                className="collab-form-input"
                style={{ minHeight: 72, resize: 'vertical' }}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
              <input type="checkbox" checked={tagAlongOpen} onChange={(e) => setTagAlongOpen(e.target.checked)} />
              Open to Tag Along mentoring (take uncertified youth on jobs)
            </label>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm" style={{ gap: 6 }}>
                <Save style={{ width: 14, height: 14 }} /> Save Profile
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Details Grid */}
      <div className="profile-details-grid">
        <div className="profile-detail-card">
          <h2 className="profile-section-title">About</h2>
          <p className="profile-bio-text">
            {activeProfile.bio || 'No bio added yet.'}
          </p>

          <h3 className="profile-subsection-title">Skills & Services</h3>
          <div className="collab-skills">
            {(activeProfile.skills || []).length > 0 ? (
              activeProfile.skills!.map((s) => (
                <span key={s} className="collab-skill-chip">{s}</span>
              ))
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--pf-text-secondary)' }}>No skills listed yet.</span>
            )}
          </div>
        </div>

        <div className="profile-detail-card">
          <h2 className="profile-section-title">Verification, Courses & Contact</h2>
          <div className="profile-contact-list">
            <div className="profile-contact-item">
              <Mail style={{ width: 14, height: 14, color: 'var(--pf-blue)' }} />
              <span>{activeProfile.email}</span>
            </div>
            {activeProfile.phone && (
              <div className="profile-contact-item">
                <Phone style={{ width: 14, height: 14, color: 'var(--pf-blue)' }} />
                <span>{activeProfile.phone}</span>
              </div>
            )}
            {activeProfile.tpin && (
              <div className="profile-contact-item">
                <ShieldCheck style={{ width: 14, height: 14, color: '#16a34a' }} />
                <span>ZRA TPIN: <code>{activeProfile.tpin}</code></span>
              </div>
            )}
            {activeProfile.website && (
              <div className="profile-contact-item">
                <Globe style={{ width: 14, height: 14, color: 'var(--pf-blue)' }} />
                <a
                  href={activeProfile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--pf-blue)', fontWeight: 600 }}
                >
                  {activeProfile.website}
                </a>
              </div>
            )}
            <div className="profile-contact-item">
              <Users style={{ width: 14, height: 14, color: 'var(--pf-blue)' }} />
              <span>{activeProfile.tagAlongOpen ? 'Open for Tag Along mentoring' : 'Not mentoring Tag Along right now'}</span>
            </div>
          </div>

          <h3 className="profile-subsection-title">Badges & Free Courses</h3>
          <div className="svc-course-badges">
            {(activeProfile.coursesCompleted || []).length > 0 ? (
              activeProfile.coursesCompleted!.map((b) => (
                <span key={b} className="svc-course-badge">
                  <Award style={{ width: 11, height: 11, display: 'inline', marginRight: 3 }} />
                  {b}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.8rem', color: 'var(--pf-text-secondary)' }}>
                No micro-courses completed yet.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions for Own Profile */}
      {isOwnProfile && (
        <div className="profile-quick-actions">
          <button type="button" className="youth-action-btn" onClick={() => setModalOpen('post_service')}>
            <PlusCircle style={{ width: 15, height: 15 }} /> Post My Service
          </button>
          <button type="button" className="youth-action-btn" onClick={() => setModalOpen('courses')}>
            <BookOpen style={{ width: 15, height: 15 }} /> Take Free Micro-Course (+Stars)
          </button>
          <button type="button" className="youth-action-btn" onClick={() => setModalOpen('tag_along')}>
            <Users style={{ width: 15, height: 15 }} /> Tag Along
          </button>
          <button type="button" className="youth-action-btn" onClick={() => openProfile('prof-cleanstar')}>
            <Sparkles style={{ width: 15, height: 15 }} /> Preview Business Profile
          </button>
        </div>
      )}

      {/* Modals */}
      <SignUpModal
        isOpen={modalOpen === 'signup'}
        onClose={() => setModalOpen(null)}
        onComplete={(newProf) => {
          dispatch({ type: 'SAVE_MY_PROFILE', profile: newProf });
        }}
      />
      <MicroCourseSheet
        isOpen={modalOpen === 'courses'}
        onClose={() => setModalOpen(null)}
        onCourseComplete={(course) => {
          const updatedCourses = Array.from(new Set([...(currentProfile.coursesCompleted || []), course.badgeLabel]));
          const newStars = (currentProfile.stars ?? 0) + course.starsOnComplete;
          dispatch({
            type: 'SAVE_MY_PROFILE',
            profile: {
              ...currentProfile,
              coursesCompleted: updatedCourses,
              stars: newStars,
              badge: getBadge(newStars),
            },
          });
        }}
      />
      <PostServiceModal isOpen={modalOpen === 'post_service'} onClose={() => setModalOpen(null)} />
      <TagAlongModal
        isOpen={modalOpen === 'tag_along'}
        onClose={() => setModalOpen(null)}
        mode={currentProfile.certificateStatus === 'certified' ? 'offer' : 'request'}
      />
    </div>
  );
}

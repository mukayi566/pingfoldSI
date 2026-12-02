// ============================================================
// PingFold – Collaborations Page
// Business <-> Business | Business <-> Individual | Individual <-> Individual
// ============================================================
import { useState } from 'react';
import {
  Handshake, Building2, User, Users, Search, MapPin, ShieldCheck,
  Star, MessageSquare, Bookmark, PlusCircle, X, CheckCircle2, Sparkles,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { LinkifiedText } from '../components/LinkifiedText';
import { ILLUSTRATIVE_COLLABORATIONS } from '../data/collaborationsData';
import type { CollaborationMode, CollaborationPost } from '../types';

const MODE_META: Record<CollaborationMode, { label: string; short: string; color: string; bg: string }> = {
  business_business: {
    label: 'Business ↔ Business',
    short: 'B2B',
    color: '#1769FF',
    bg: 'rgba(23, 105, 255, 0.1)',
  },
  business_individual: {
    label: 'Business ↔ Individual',
    short: 'B2I',
    color: '#7c3aed',
    bg: 'rgba(124, 58, 237, 0.1)',
  },
  individual_individual: {
    label: 'Individual ↔ Individual',
    short: 'I2I',
    color: '#0d9488',
    bg: 'rgba(13, 148, 136, 0.1)',
  },
};

export function CollaborationsPage() {
  const { dispatch, openProfile } = useApp();

  const [posts, setPosts] = useState<CollaborationPost[]>(ILLUSTRATIVE_COLLABORATIONS);
  const [modeFilter, setModeFilter] = useState<'all' | CollaborationMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [isPostOpen, setIsPostOpen] = useState(false);

  // New collaboration form state
  const [newMode, setNewMode] = useState<CollaborationMode>('business_individual');
  const [newTitle, setNewTitle] = useState('');
  const [newInitiator, setNewInitiator] = useState('');
  const [newLocation, setNewLocation] = useState('Lusaka, Zambia');
  const [newCategory, setNewCategory] = useState('Cleaning & Domestic');
  const [newLookingFor, setNewLookingFor] = useState('');
  const [newTerms, setNewTerms] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newSkills, setNewSkills] = useState('');
  const [postedSuccess, setPostedSuccess] = useState(false);

  const filteredPosts = posts.filter((post) => {
    if (modeFilter !== 'all' && post.mode !== modeFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      post.title.toLowerCase().includes(q) ||
      post.initiatorName.toLowerCase().includes(q) ||
      post.lookingFor.toLowerCase().includes(q) ||
      post.location.toLowerCase().includes(q) ||
      post.category.toLowerCase().includes(q) ||
      post.skillsNeeded.some((s) => s.toLowerCase().includes(q))
    );
  });

  function toggleSave(id: string) {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleChatCollaborate(post: CollaborationPost) {
    const meta = MODE_META[post.mode];
    dispatch({
      type: 'OPEN_CHAT_WITH',
      thread: {
        id: `chat-${post.id}`,
        participantName: post.initiatorName,
        participantRole: `${meta.label}${post.verifiedTpin ? ' · ZRA TPIN Verified' : ''}`,
        location: post.location,
        category: post.mode === 'individual_individual' ? 'tag_along' : 'job',
        subjectTitle: post.title,
        subjectMeta: post.terms,
        verified: Boolean(post.verifiedTpin),
      },
      initialPrompt: `Hi! Thanks for reaching out about "${post.title}" (${meta.label}). Tell us a bit about how you'd like to collaborate!`,
    });
  }

  function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim() || !newInitiator.trim() || !newLookingFor.trim()) return;

    const initiatorType = newMode === 'individual_individual' ? 'individual' : 'business';
    const created: CollaborationPost = {
      id: `collab-user-${Date.now()}`,
      mode: newMode,
      title: newTitle.trim(),
      initiatorName: newInitiator.trim(),
      initiatorType,
      location: newLocation.trim() || 'Lusaka, Zambia',
      category: newCategory,
      lookingFor: newLookingFor.trim(),
      terms: newTerms.trim() || 'Negotiable split / terms',
      description: newDescription.trim() || newLookingFor.trim(),
      skillsNeeded: newSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      verifiedTpin: initiatorType === 'business',
      stars: initiatorType === 'individual' ? 4.0 : undefined,
      postedAt: new Date().toISOString().slice(0, 10),
      illustrative: true,
    };

    setPosts((prev) => [created, ...prev]);
    setPostedSuccess(true);
    setTimeout(() => {
      setPostedSuccess(false);
      setIsPostOpen(false);
      setNewTitle('');
      setNewInitiator('');
      setNewLookingFor('');
      setNewTerms('');
      setNewDescription('');
      setNewSkills('');
    }, 1100);
  }

  return (
    <div className="collab-page">
      {/* Header */}
      <div className="collab-header">
        <div>
          <div className="collab-eyebrow">
            <Handshake style={{ width: 15, height: 15 }} />
            <span>PingFold Partnerships</span>
          </div>
          <h1 className="collab-title">Collaborations</h1>
          <p className="collab-subtitle">
            Partner across Zambia — businesses teaming up with businesses, businesses working with skilled individuals, or individuals joining forces.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setIsPostOpen(true)}
          style={{ borderRadius: 24, gap: 6, flexShrink: 0 }}
        >
          <PlusCircle style={{ width: 16, height: 16 }} />
          <span>Post Collaboration</span>
        </button>
      </div>

      {/* Controls: Mode filter + Search */}
      <div className="collab-controls">
        <div className="collab-filter-pills">
          <button
            type="button"
            className={`collab-pill ${modeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setModeFilter('all')}
          >
            All ({posts.length})
          </button>
          <button
            type="button"
            className={`collab-pill ${modeFilter === 'business_business' ? 'active' : ''}`}
            onClick={() => setModeFilter('business_business')}
          >
            <Building2 style={{ width: 13, height: 13 }} /> Business ↔ Business
          </button>
          <button
            type="button"
            className={`collab-pill ${modeFilter === 'business_individual' ? 'active' : ''}`}
            onClick={() => setModeFilter('business_individual')}
          >
            <Handshake style={{ width: 13, height: 13 }} /> Business ↔ Individual
          </button>
          <button
            type="button"
            className={`collab-pill ${modeFilter === 'individual_individual' ? 'active' : ''}`}
            onClick={() => setModeFilter('individual_individual')}
          >
            <Users style={{ width: 13, height: 13 }} /> Individual ↔ Individual
          </button>
        </div>

        <div className="collab-search-box">
          <Search style={{ width: 15, height: 15, color: 'var(--pf-text-secondary)' }} />
          <input
            type="text"
            className="collab-search-input"
            placeholder="Search by skill, city or partner…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search collaborations"
          />
        </div>
      </div>

      {/* Grid */}
      {filteredPosts.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center', marginTop: 16 }}>
          <Sparkles style={{ width: 32, height: 32, color: 'var(--pf-blue)', margin: '0 auto 10px' }} />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 6 }}>No collaborations found</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--pf-text-secondary)', marginBottom: 14 }}>
            Try another filter or post your own collaboration request.
          </p>
          <button className="btn btn-primary btn-sm" onClick={() => setIsPostOpen(true)}>
            Post Collaboration
          </button>
        </div>
      ) : (
        <div className="collab-grid">
          {filteredPosts.map((post) => {
            const meta = MODE_META[post.mode];
            const isSaved = savedIds.has(post.id);
            return (
              <article key={post.id} className="collab-card">
                <div className="collab-card-top">
                  <span
                    className="collab-mode-badge"
                    style={{ color: meta.color, background: meta.bg, borderColor: `${meta.color}33` }}
                  >
                    {post.mode === 'business_business' && <Building2 style={{ width: 12, height: 12 }} />}
                    {post.mode === 'business_individual' && <Handshake style={{ width: 12, height: 12 }} />}
                    {post.mode === 'individual_individual' && <User style={{ width: 12, height: 12 }} />}
                    {meta.label}
                  </span>
                  <span className="svc-illustrative-badge" style={{ marginBottom: 0 }}>
                    Illustrative
                  </span>
                </div>

                <h2 className="collab-card-title">{post.title}</h2>

                <div className="collab-initiator-row">
                  <button
                    type="button"
                    className="svc-worker-link"
                    style={{ fontWeight: 700 }}
                    onClick={() =>
                      openProfile(undefined, {
                        name: post.initiatorName,
                        companyName: post.initiatorType === 'business' ? post.initiatorName : undefined,
                        role: post.initiatorType === 'business' ? 'employer' : 'job_seeker',
                        location: post.location,
                        skills: post.skillsNeeded,
                        stars: post.stars ?? 4.6,
                        tpin: post.verifiedTpin ? '1002345678' : undefined,
                        bio: post.description,
                      })
                    }
                  >
                    {post.initiatorName}
                  </button>
                  {post.verifiedTpin && (
                    <span className="chat-verified-chip">
                      <ShieldCheck style={{ width: 11, height: 11 }} /> TPIN Verified
                    </span>
                  )}
                  {typeof post.stars === 'number' && (
                    <span className="collab-star-chip">
                      <Star style={{ width: 11, height: 11, color: '#f59e0b', fill: '#f59e0b' }} /> {post.stars.toFixed(1)}
                    </span>
                  )}
                  <span className="collab-loc">
                    <MapPin style={{ width: 11, height: 11 }} /> {post.location}
                  </span>
                </div>

                <div className="collab-looking-box">
                  <span className="collab-looking-label">Looking for</span>
                  <p className="collab-looking-text">{post.lookingFor}</p>
                </div>

                <p className="collab-desc"><LinkifiedText text={post.description} /></p>

                <div className="collab-terms-row">
                  <span className="collab-terms-label">Terms:</span>
                  <span className="collab-terms-value">{post.terms}</span>
                </div>

                {post.skillsNeeded.length > 0 && (
                  <div className="collab-skills">
                    {post.skillsNeeded.map((s) => (
                      <span key={s} className="collab-skill-chip">{s}</span>
                    ))}
                  </div>
                )}

                <div className="collab-card-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1, justifyContent: 'center', gap: 6 }}
                    onClick={() => handleChatCollaborate(post)}
                  >
                    <MessageSquare style={{ width: 14, height: 14 }} />
                    Collaborate & Chat
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${isSaved ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleSave(post.id)}
                    aria-label={isSaved ? 'Unsave collaboration' : 'Save collaboration'}
                  >
                    <Bookmark style={{ width: 14, height: 14 }} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Post Collaboration Modal */}
      {isPostOpen && (
        <div className="opp-detail-overlay" onClick={() => setIsPostOpen(false)} style={{ zIndex: 700 }}>
          <div className="card signup-modal-card post-svc-modal" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setIsPostOpen(false)}
              className="opp-detail-close"
              style={{ position: 'absolute', top: 16, right: 16 }}
              aria-label="Close"
            >
              <X style={{ width: 16, height: 16 }} />
            </button>

            {postedSuccess ? (
              <div style={{ textAlign: 'center', padding: '28px 12px' }}>
                <CheckCircle2 style={{ width: 48, height: 48, color: 'var(--pf-success, #22c55e)', margin: '0 auto 12px' }} />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 6 }}>Collaboration Posted!</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--pf-text-secondary)' }}>
                  Your partnership listing is now visible in Collaborations.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreatePost}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--pf-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  New Partnership
                </span>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--pf-navy)', marginTop: 4, marginBottom: 14 }}>
                  Post a Collaboration
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 6 }}>
                      Collaboration Type
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                      {(
                        [
                          { id: 'business_business', label: 'Business ↔ Business' },
                          { id: 'business_individual', label: 'Business ↔ Individual' },
                          { id: 'individual_individual', label: 'Individual ↔ Individual' },
                        ] as { id: CollaborationMode; label: string }[]
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`btn ${newMode === opt.id ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ fontSize: '0.72rem', padding: '8px 6px', textAlign: 'center', justifyContent: 'center' }}
                          onClick={() => setNewMode(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                      {newMode === 'individual_individual' ? 'Your Name *' : 'Business / Organisation Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      className="collab-form-input"
                      placeholder={newMode === 'individual_individual' ? 'e.g. Mutale B.' : 'e.g. Lusaka Events Ltd'}
                      value={newInitiator}
                      onChange={(e) => setNewInitiator(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                      Collaboration Title *
                    </label>
                    <input
                      type="text"
                      required
                      className="collab-form-input"
                      placeholder="e.g. Salon Seeking Braider for Weekend Split"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                      Who / What are you looking for? *
                    </label>
                    <input
                      type="text"
                      required
                      className="collab-form-input"
                      placeholder="e.g. 1 experienced braider or delivery rider"
                      value={newLookingFor}
                      onChange={(e) => setNewLookingFor(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                        Location
                      </label>
                      <input
                        type="text"
                        className="collab-form-input"
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                        Category
                      </label>
                      <input
                        type="text"
                        className="collab-form-input"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                      Pay / Revenue Split Terms
                    </label>
                    <input
                      type="text"
                      className="collab-form-input"
                      placeholder="e.g. 60/40 split or K300 per job"
                      value={newTerms}
                      onChange={(e) => setNewTerms(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                      Skills Needed (comma-separated)
                    </label>
                    <input
                      type="text"
                      className="collab-form-input"
                      placeholder="e.g. Cleaning, Punctuality, Own Tools"
                      value={newSkills}
                      onChange={(e) => setNewSkills(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: 4 }}>
                      Details
                    </label>
                    <textarea
                      className="collab-form-input"
                      style={{ minHeight: 72, resize: 'vertical' }}
                      placeholder="Describe how the collaboration will work…"
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 18 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setIsPostOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Publish Collaboration
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


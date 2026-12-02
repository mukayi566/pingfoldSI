// ============================================================
// PingFold – Opportunity Platform Home Screen
// Chat-first: animated pill input, greeting, result cards,
// piece jobs (cleaning, laundry, etc.), quick filters & sign up
// Youth features: service posts, micro-courses, tag along
// ============================================================
import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, MicOff, Search, Sparkles, UserPlus, BookOpen, Users, PlusCircle, MessageCircle, MapPin } from 'lucide-react';
import { Logo } from '../components/Logo';
import { OpportunityCard } from '../components/OpportunityCard';
import { SignUpModal } from '../components/SignUpModal';
import { ServicePostCard } from '../components/ServicePostCard';
import { MicroCourseSheet } from '../components/MicroCourseSheet';
import { PostServiceModal } from '../components/PostServiceModal';
import { TagAlongModal } from '../components/TagAlongModal';
import { LinkifiedText } from '../components/LinkifiedText';
import { useApp } from '../store/AppContext';
import { useTranslation } from '../i18n/LanguageContext';
import {
  type Opportunity,
} from '../data/opportunitiesData';
import {
  ILLUSTRATIVE_SERVICE_POSTS,
} from '../data/microCoursesData';
import { askMainAgent, type AiActionTarget, type AiChatResponse } from '../utils/aiRouter';

// ── Typing indicator ──────────────────────────────────────────
function TypingIndicator() {
  return (
    <div className="opp-typing-indicator">
      <span />
      <span />
      <span />
    </div>
  );
}

// ── Quick Work Category Badges ───────────────────────────────
const QUICK_CATEGORIES = [
  { label: '🧹 Cleaning', query: 'cleaning piece jobs near me' },
  { label: '🧺 Laundry & Ironing', query: 'laundry ironing gig work' },
  { label: '🍳 Cooking & Catering', query: 'cooking catering piece jobs Lusaka' },
  { label: '🌱 Gardening', query: 'gardening' },
  { label: '🚚 Delivery', query: 'delivery' },
  { label: '🔧 Fundi & Trades', query: 'fundi repair plumbing' },
  { label: '🏛️ Tenders & Contracts', query: 'government tenders open now' },
];

// ── Voice waveform (reused from original) ─────────────────────
const BAR_COUNT = 20;

function VoiceWaveform({ analyser }: { analyser: AnalyserNode | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const dataArr = useRef<Uint8Array<ArrayBuffer>>(new Uint8Array(0) as Uint8Array<ArrayBuffer>);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (analyser) dataArr.current = new Uint8Array(analyser.frequencyBinCount);
    const W = canvas.width = canvas.offsetWidth * devicePixelRatio;
    const H = canvas.height = canvas.offsetHeight * devicePixelRatio;
    const barW = W / BAR_COUNT;
    const gapW = barW * 0.35;
    const fillW = barW - gapW;
    const midY = H / 2;
    const maxAmp = H * 0.46;

    function draw() {
      ctx!.clearRect(0, 0, W, H);
      let levels: number[];
      if (analyser) {
        analyser.getByteFrequencyData(dataArr.current);
        const step = Math.floor(dataArr.current.length / BAR_COUNT);
        levels = Array.from({ length: BAR_COUNT }, (_, i) => dataArr.current[i * step] / 255);
      } else {
        const t = Date.now() / 800;
        levels = Array.from({ length: BAR_COUNT }, (_, i) => 0.08 + 0.06 * Math.sin(t + i * 0.6));
      }
      const grad = ctx!.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, 'rgba(23,105,255,0.9)');
      grad.addColorStop(0.5, 'rgba(100,70,255,0.95)');
      grad.addColorStop(1, 'rgba(23,105,255,0.9)');
      ctx!.fillStyle = grad;
      levels.forEach((lvl, i) => {
        const amp = Math.max(0.04, lvl) * maxAmp;
        const x = i * barW + gapW / 2;
        const r = fillW / 2;
        const radius = Math.min(r, amp, fillW / 2);
        ctx!.beginPath();
        ctx!.moveTo(x + radius, midY - amp);
        ctx!.arcTo(x + fillW, midY - amp, x + fillW, midY + amp, radius);
        ctx!.arcTo(x + fillW, midY + amp, x, midY + amp, radius);
        ctx!.arcTo(x, midY + amp, x, midY - amp, radius);
        ctx!.arcTo(x, midY - amp, x + fillW, midY - amp, radius);
        ctx!.closePath();
        ctx!.fill();
      });
      rafRef.current = requestAnimationFrame(draw);
    }
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [analyser]);

  return <canvas ref={canvasRef} className="voice-waveform-canvas" aria-label="Voice waveform" />;
}

// ── Phase machine ─────────────────────────────────────────────
type Phase =
  | 'idle'       // greeting + chips + bottom input
  | 'animating'  // pill flying to top (~600ms)
  | 'searching'  // typing indicator
  | 'results';   // cards + follow-up input

// ── Main component ────────────────────────────────────────────
export function HomeScreen() {
  const { t } = useTranslation();
  const { navigateTo, dispatch, openBrowser } = useApp();

  const [phase, setPhase] = useState<Phase>('idle');
  const [query, setQuery] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [results, setResults] = useState<Opportunity[]>([]);
  const [aiResponse, setAiResponse] = useState<AiChatResponse | null>(null);
  const [currentQuery, setCurrentQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isCourseOpen, setIsCourseOpen] = useState(false);
  const [isPostServiceOpen, setIsPostServiceOpen] = useState(false);
  const [isTagAlongOpen, setIsTagAlongOpen] = useState(false);
  const [homeTab, setHomeTab] = useState<'search' | 'services'>('search');

  // Voice
  const [isListening, setIsListening] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const recognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const followRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Focus input on mount
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Scroll results into view when they appear
  useEffect(() => {
    if (phase === 'results') {
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    }
  }, [phase]);

  // ── Execute AI action (open any page or modal) ──────────────
  const executeAiAction = useCallback((action: AiActionTarget) => {
    if (action.type === 'navigate') {
      navigateTo(action.module);
    } else if (action.type === 'modal') {
      if (action.modal === 'signup') setIsSignUpOpen(true);
      else if (action.modal === 'courses') setIsCourseOpen(true);
      else if (action.modal === 'post_service') setIsPostServiceOpen(true);
      else if (action.modal === 'tag_along') setIsTagAlongOpen(true);
    } else if (action.type === 'tab') {
      setPhase('idle');
      setHomeTab(action.tab);
    } else if (action.type === 'browser') {
      openBrowser(action.url, action.label);
    }
  }, [navigateTo, openBrowser]);

  const historyRef = useRef<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  const searchSeqRef = useRef(0);

  // ── Run AI chat / search ────────────────────────────────────
  const runSearch = useCallback((text: string) => {
    if (!text.trim()) return;
    const q = text.trim();
    const seq = ++searchSeqRef.current;
    setCurrentQuery(q);
    setPhase('animating');
    setFilterType('all');

    const animDone = new Promise<void>((resolve) => {
      setTimeout(() => {
        if (seq === searchSeqRef.current) setPhase('searching');
        resolve();
      }, 450);
    });

    const aiPromise = askMainAgent(q, historyRef.current);

    void Promise.all([animDone, aiPromise]).then(([, res]) => {
      if (seq !== searchSeqRef.current) return;
      historyRef.current = [
        ...historyRef.current.slice(-4),
        { role: 'user', content: q },
        { role: 'assistant', content: res.reply },
      ];
      setAiResponse(res);
      setResults(res.opportunities);
      setPhase('results');
      if (res.autoOpenUrl) {
        openBrowser(res.autoOpenUrl);
      }
    });
  }, [openBrowser]);

  // ── Follow-up AI chat ───────────────────────────────────────
  const runFollowUp = useCallback((text: string) => {
    if (!text.trim()) return;
    const nextQ = text.trim();
    const seq = ++searchSeqRef.current;
    setCurrentQuery(nextQ);
    setFollowUp('');
    setPhase('searching');

    void askMainAgent(nextQ, historyRef.current).then((res) => {
      if (seq !== searchSeqRef.current) return;
      historyRef.current = [
        ...historyRef.current.slice(-4),
        { role: 'user', content: nextQ },
        { role: 'assistant', content: res.reply },
      ];
      setAiResponse(res);
      setResults(res.opportunities);
      setPhase('results');
      if (res.autoOpenUrl) {
        openBrowser(res.autoOpenUrl);
      }
    });
  }, [openBrowser]);

  // ── Voice ────────────────────────────────────────────────────
  const stopAudio = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close();
    streamRef.current = null;
    audioCtxRef.current = null;
    analyserRef.current = null;
    setAnalyser(null);
  }, []);

  const toggleVoice = useCallback(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Voice input is not supported in your browser.'); return; }
    if (isListening) {
      recognitionRef.current?.stop();
      stopAudio();
      setIsListening(false);
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      .then((stream) => {
        streamRef.current = stream;
        const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
        const ac = new AC() as AudioContext;
        audioCtxRef.current = ac;
        const src = ac.createMediaStreamSource(stream);
        const node = ac.createAnalyser();
        node.fftSize = 256; node.smoothingTimeConstant = 0.8;
        src.connect(node);
        analyserRef.current = node;
        setAnalyser(node);
      })
      .catch(() => {/* mic denied */ });

    const recognition = new SR() as any;
    recognition.lang = 'en-ZM';
    recognition.interimResults = true;
    recognition.onresult = (event: any) => {
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript;
      }
      if (final) setQuery((prev) => prev ? `${prev} ${final}` : final);
    };
    recognition.onend = () => { stopAudio(); setIsListening(false); };
    recognition.onerror = () => { stopAudio(); setIsListening(false); };
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }, [isListening, stopAudio]);

  // Filtered results based on active category pill
  const displayedResults = results.filter((item) => {
    if (filterType === 'all') return true;
    if (filterType === 'gig') return item.type === 'gig';
    if (filterType === 'job') return item.type === 'job';
    if (filterType === 'tender') return item.type === 'tender' || item.type === 'contract';
    if (filterType === 'cleaning_laundry') {
      return item.keywords.some((k) => ['cleaning', 'cleaner', 'laundry', 'ironing', 'wash'].includes(k));
    }
    return true;
  });

  // ── Render: IDLE ─────────────────────────────────────────────
  if (phase === 'idle') {
    return (
      <div className="opp-idle-screen">
        {/* Clean Top Bar: Segmented Mode Switch + Account/Chat Actions */}
        <header className="opp-top-bar">
          <div className="home-tab-row" role="tablist" aria-label="Home mode">
            <button
              role="tab"
              aria-selected={homeTab === 'search'}
              className={`home-tab-btn ${homeTab === 'search' ? 'home-tab-btn--active' : ''}`}
              onClick={() => setHomeTab('search')}
            >
              <Search style={{ width: 14, height: 14 }} />
              <span>Find Opportunities</span>
            </button>
            <button
              role="tab"
              aria-selected={homeTab === 'services'}
              className={`home-tab-btn ${homeTab === 'services' ? 'home-tab-btn--active' : ''}`}
              onClick={() => setHomeTab('services')}
            >
              <Users style={{ width: 14, height: 14 }} />
              <span>Browse Workers</span>
            </button>
          </div>

          <div className="opp-top-cta">
            <button
              onClick={() => navigateTo('messages')}
              className="opp-header-btn"
            >
              <MessageCircle style={{ width: 14, height: 14, color: 'var(--pf-blue)' }} />
              <span>Messages</span>
            </button>
            <button
              onClick={() => setIsSignUpOpen(true)}
              className="opp-header-btn opp-header-btn--primary"
            >
              <UserPlus style={{ width: 14, height: 14 }} />
              <span>Sign Up / Post a Job</span>
            </button>
          </div>
        </header>

        {/* Main Hero / Content */}
        <div className={`opp-greeting-wrap ${homeTab === 'services' ? 'opp-greeting-wrap--wide' : ''}`}>
          <div className="opp-hero-brand">
            <Logo size="lg" />
          </div>

          <h1 className="opp-greeting-title">{t.home.title}</h1>

          {homeTab === 'search' ? (
            <>
              <p className="opp-greeting-sub">
                Piece jobs, domestic work, full-time roles, and tenders across Zambia — matched near you.
              </p>

              {/* Single Curated Quick-Search Row */}
              <div className="opp-chips-section">
                <div className="opp-chips">
                  {QUICK_CATEGORIES.map((cat, i) => (
                    <button
                      key={cat.label}
                      type="button"
                      className="opp-chip"
                      onClick={() => { setQuery(cat.query); runSearch(cat.query); }}
                      id={`opp-chip-${i}`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Refined Quick Actions Strip */}
              <div className="youth-action-row" aria-label="Quick actions">
                <button className="youth-action-btn" onClick={() => setIsPostServiceOpen(true)}>
                  <span className="youth-action-icon">
                    <PlusCircle style={{ width: 15, height: 15 }} />
                  </span>
                  <span>Post My Service</span>
                </button>
                <button className="youth-action-btn" onClick={() => setIsCourseOpen(true)}>
                  <span className="youth-action-icon">
                    <BookOpen style={{ width: 15, height: 15 }} />
                  </span>
                  <span>Free Courses</span>
                </button>
                <button className="youth-action-btn" onClick={() => setIsTagAlongOpen(true)}>
                  <span className="youth-action-icon">
                    <Users style={{ width: 15, height: 15 }} />
                  </span>
                  <span>Tag Along</span>
                </button>
              </div>

              {/* Subtle Proximity Caption */}
              <div className="proximity-notice">
                <MapPin style={{ width: 13, height: 13, color: 'var(--pf-blue)', flexShrink: 0 }} />
                <span>
                  Notifies workers <strong>nearest first</strong>, then expands city-wide
                </span>
              </div>
            </>
          ) : (
            /* Browse Workers tab */
            <>
              <p className="opp-greeting-sub">
                Browse vetted youth workers available near you for cleaning, hair, gardening, delivery and more.
              </p>
              <div className="svc-posts-grid">
                {ILLUSTRATIVE_SERVICE_POSTS.map((post, idx) => (
                  <ServicePostCard
                    key={post.id}
                    post={post}
                    style={{ animationDelay: `${idx * 80}ms` }}
                  />
                ))}
              </div>
              <button className="youth-action-btn youth-action-btn--cta" style={{ marginTop: 20 }} onClick={() => setIsPostServiceOpen(true)}>
                <PlusCircle style={{ width: 15, height: 15 }} />
                <span>Post Your Own Service</span>
              </button>
            </>
          )}
        </div>

        {/* Pinned bottom input */}
        <div className="opp-input-dock">
          <div className="opp-input-pill">
            {isListening ? (
              <div className="voice-listening-area" style={{ flex: 1, height: 36 }}>
                <VoiceWaveform analyser={analyser} />
                <span className="voice-listening-label">
                  <span className="voice-dot" />
                  {t.home.listening}
                </span>
              </div>
            ) : (
              <input
                ref={inputRef}
                className="opp-input-field"
                placeholder="Ask PingFold AI for piece jobs, courses, collaborations, or any page…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') runSearch(query); }}
                aria-label={t.home.inputPlaceholder}
                id="opp-main-input"
              />
            )}
            <button
              className="btn-icon"
              onClick={toggleVoice}
              aria-label={isListening ? t.home.listening : t.home.voiceInput}
              title={isListening ? t.home.listening : t.home.voiceInput}
            >
              {isListening ? <MicOff style={{ width: 17, height: 17 }} /> : <Mic style={{ width: 17, height: 17 }} />}
            </button>
            <button
              className="opp-send-btn"
              onClick={() => runSearch(query)}
              disabled={!query.trim() && !isListening}
              aria-label={t.home.send}
              id="opp-send-btn"
            >
              <Send style={{ width: 16, height: 16 }} />
            </button>
          </div>
        </div>

        {/* Sign Up Modal */}
        <SignUpModal
          isOpen={isSignUpOpen}
          onClose={() => setIsSignUpOpen(false)}
          onComplete={(profile) => {
            dispatch({ type: 'SAVE_MY_PROFILE', profile });
            navigateTo('profile');
          }}
        />
        <MicroCourseSheet isOpen={isCourseOpen} onClose={() => setIsCourseOpen(false)} />
        <PostServiceModal isOpen={isPostServiceOpen} onClose={() => setIsPostServiceOpen(false)} />
        <TagAlongModal isOpen={isTagAlongOpen} onClose={() => setIsTagAlongOpen(false)} mode="request" />
      </div>
    );
  }

  // ── Render: ANIMATING + SEARCHING + RESULTS ───────────────────
  return (
    <div className="opp-search-screen">
      {/* Search pill — pinned to top */}
      <div className={`opp-search-pill-wrap ${phase === 'animating' ? 'animating' : 'settled'}`}>
        <div className="opp-search-pill">
          <Search style={{ width: 15, height: 15, color: '#1769FF', flexShrink: 0 }} />
          <span className="opp-search-pill-text">{currentQuery}</span>
          <button
            className="opp-search-pill-clear"
            onClick={() => { setPhase('idle'); setQuery(''); setResults([]); }}
            aria-label="New search"
          >
            ×
          </button>
        </div>
      </div>

      {/* Content area */}
      <div className="opp-search-content" ref={resultsRef}>
        {/* Typing indicator */}
        {phase === 'searching' && (
          <div className="opp-searching-wrap">
            <TypingIndicator />
            <span className="opp-searching-label">Finding available piece jobs & opportunities…</span>
          </div>
        )}

        {/* Result cards + AI Assistant response */}
        {phase === 'results' && (
          <>
            {aiResponse && (
              <div className="ai-assistant-card">
                <div className="ai-assistant-header">
                  <span className="ai-assistant-badge">
                    <Sparkles style={{ width: 13, height: 13 }} /> PingFold
                  </span>
                  <span className="opp-illustrative-notice">{t.home.illustrativeNotice}</span>
                </div>
                <p className="ai-assistant-reply">
                  <LinkifiedText text={aiResponse.reply.replace(/\*\*/g, '')} />
                </p>
                {aiResponse.actions.length > 0 && (
                  <div className="ai-action-chips">
                    {aiResponse.actions.map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        className="ai-action-chip"
                        onClick={() => executeAiAction(act)}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Inline Youth Service Providers if matched */}
            {aiResponse && aiResponse.services.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div className="ai-section-label">Youth Service Providers</div>
                <div className="svc-posts-grid" style={{ marginTop: 8 }}>
                  {aiResponse.services.map((post, idx) => (
                    <ServicePostCard key={post.id} post={post} style={{ animationDelay: `${idx * 80}ms` }} />
                  ))}
                </div>
              </div>
            )}

            {/* Inline Collaborations if matched */}
            {aiResponse && aiResponse.collaborations.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div className="ai-section-label">Matching Collaborations</div>
                <div className="collab-grid" style={{ marginTop: 8 }}>
                  {aiResponse.collaborations.map((c) => (
                    <div key={c.id} className="collab-card">
                      <h3 className="collab-card-title">{c.title}</h3>
                      <div style={{ fontSize: '0.8rem', color: 'var(--pf-text-secondary)' }}>
                        <strong>{c.initiatorName}</strong> · {c.location}
                      </div>
                      <p className="collab-desc">{c.lookingFor}</p>
                      <div className="collab-terms-row">
                        <span className="collab-terms-label">Terms:</span>
                        <span className="collab-terms-value">{c.terms}</span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ justifyContent: 'center', marginTop: 6 }}
                        onClick={() =>
                          dispatch({
                            type: 'OPEN_CHAT_WITH',
                            thread: {
                              id: `chat-${c.id}`,
                              participantName: c.initiatorName,
                              participantRole: 'Collaboration Partner',
                              location: c.location,
                              category: c.mode === 'individual_individual' ? 'tag_along' : 'job',
                              subjectTitle: c.title,
                              subjectMeta: c.terms,
                              verified: Boolean(c.verifiedTpin),
                            },
                            initialPrompt: `Hi! Thanks for reaching out about "${c.title}". How would you like to collaborate?`,
                          })
                        }
                      >
                        Collaborate & Chat
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Inline Micro-Courses if matched */}
            {aiResponse && aiResponse.courses.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <div className="ai-section-label">Free Micro-Courses</div>
                <div className="course-grid" style={{ marginTop: 8 }}>
                  {aiResponse.courses.map((course) => (
                    <button
                      key={course.id}
                      type="button"
                      className="course-card"
                      onClick={() => setIsCourseOpen(true)}
                    >
                      <span className="course-emoji">{course.emoji}</span>
                      <div className="course-card-body">
                        <span className="course-card-title">{course.title}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--pf-text-secondary)' }}>
                          {course.durationMinutes} min · {course.lessons.length} lessons · +{course.starsOnComplete}⭐
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Opportunities section (if any or if opportunities search) */}
            {results.length > 0 && (
              <>
                <div className="opp-results-header" style={{ marginTop: 18 }}>
                  <div>
                    <span className="opp-results-count">
                      {displayedResults.length} {displayedResults.length === 1 ? 'opportunity' : 'opportunities'} available
                    </span>
                  </div>

                  {/* Filter tabs */}
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                    {[
                      { id: 'all', label: `All (${results.length})` },
                      { id: 'gig', label: 'Piece Jobs & Gigs' },
                      { id: 'cleaning_laundry', label: 'Cleaning & Laundry' },
                      { id: 'job', label: 'Full-time' },
                      { id: 'tender', label: 'Tenders & Contracts' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilterType(f.id)}
                        className={`btn btn-sm ${filterType === f.id ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ fontSize: '0.75rem', borderRadius: 20, padding: '3px 10px' }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {displayedResults.length === 0 ? (
                  <div className="card" style={{ padding: 32, textAlign: 'center', marginTop: 16 }}>
                    <Sparkles style={{ width: 32, height: 32, color: 'var(--pf-blue)', margin: '0 auto 12px' }} />
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 6 }}>
                      No exact match in this filter
                    </h3>
                    <p style={{ color: 'var(--pf-text-secondary)', fontSize: '0.875rem', marginBottom: 16 }}>
                      Try switching to "All" or ask PingFold for another feature.
                    </p>
                    <button className="btn btn-secondary btn-sm" onClick={() => setFilterType('all')}>
                      Show all results ({results.length})
                    </button>
                  </div>
                ) : (
                  <div className="opp-results-list">
                    {displayedResults.map((opp, idx) => (
                      <OpportunityCard
                        key={opp.id}
                        opportunity={opp}
                        style={{
                          animationDelay: `${idx * 100}ms`,
                        }}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Follow-up AI chat input */}
            <div className="opp-followup-dock">
              <div className="opp-input-pill opp-followup-pill">
                <input
                  ref={followRef}
                  className="opp-input-field"
                  placeholder="Chat with PingFold AI — ask for jobs, courses, collaborations, Shield, Pay, or any page…"
                  value={followUp}
                  onChange={(e) => setFollowUp(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') runFollowUp(followUp); }}
                  aria-label={t.home.followUpPlaceholder}
                  id="opp-followup-input"
                />
                <button
                  className="opp-send-btn"
                  onClick={() => runFollowUp(followUp)}
                  disabled={!followUp.trim()}
                  aria-label="Send to PingFold"
                >
                  <Send style={{ width: 16, height: 16 }} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Sign Up Modal */}
      <SignUpModal
        isOpen={isSignUpOpen}
        onClose={() => setIsSignUpOpen(false)}
        onComplete={(profile) => {
          dispatch({ type: 'SAVE_MY_PROFILE', profile });
          navigateTo('profile');
        }}
      />
      <MicroCourseSheet isOpen={isCourseOpen} onClose={() => setIsCourseOpen(false)} />
      <PostServiceModal isOpen={isPostServiceOpen} onClose={() => setIsPostServiceOpen(false)} />
      <TagAlongModal isOpen={isTagAlongOpen} onClose={() => setIsTagAlongOpen(false)} mode="request" />
    </div>
  );
}

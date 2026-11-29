// ============================================================
// PingFold – Opportunity Platform Home Screen
// Chat-first: animated pill input, greeting, result cards,
// piece jobs (cleaning, laundry, etc.), quick filters & sign up
// ============================================================
import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Mic, MicOff, Search, Briefcase, FileText, Zap, Sparkles, UserPlus } from 'lucide-react';
import { Logo } from '../components/Logo';
import { OpportunityCard } from '../components/OpportunityCard';
import { SignUpModal } from '../components/SignUpModal';
import { useTranslation } from '../i18n/LanguageContext';
import {
  searchOpportunities,
  EXAMPLE_PROMPTS,
  type Opportunity,
} from '../data/opportunitiesData';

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

// ── Prompt chip icons ─────────────────────────────────────────
const CHIP_ICONS = [
  <Search key="s" style={{ width: 13, height: 13 }} />,
  <Briefcase key="b" style={{ width: 13, height: 13 }} />,
  <Zap key="z" style={{ width: 13, height: 13 }} />,
  <FileText key="f" style={{ width: 13, height: 13 }} />,
];

// ── Quick Work Category Badges ───────────────────────────────
const POPULAR_QUICK_SEARCHES = [
  { label: '🧹 Cleaning', query: 'cleaning' },
  { label: '🧺 Laundry & Ironing', query: 'laundry' },
  { label: '🍳 Cooking & Catering', query: 'cooking' },
  { label: '🌱 Gardening', query: 'gardening' },
  { label: '🚚 Delivery', query: 'delivery' },
  { label: '🛡️ Security', query: 'security' },
  { label: '🔧 Fundi & Trades', query: 'fundi repair plumbing' },
  { label: '🏛️ Tenders', query: 'tender' },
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

  const [phase, setPhase] = useState<Phase>('idle');
  const [query, setQuery] = useState('');
  const [followUp, setFollowUp] = useState('');
  const [results, setResults] = useState<Opportunity[]>([]);
  const [currentQuery, setCurrentQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);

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

  // ── Run search ──────────────────────────────────────────────
  const runSearch = useCallback((text: string) => {
    if (!text.trim()) return;
    const q = text.trim();
    setCurrentQuery(q);
    setPhase('animating');
    setFilterType('all');

    // After pill animation (~600ms), show typing indicator
    setTimeout(() => {
      setPhase('searching');

      // Simulate AI search latency (~1.2s)
      setTimeout(() => {
        const found = searchOpportunities({ query: q });
        setResults(found);
        setPhase('results');
      }, 1200);
    }, 620);
  }, []);

  // ── Follow-up search ────────────────────────────────────────
  const runFollowUp = useCallback((text: string) => {
    if (!text.trim()) return;
    const combined = `${currentQuery} ${text.trim()}`;
    setCurrentQuery(combined);
    setFollowUp('');
    setPhase('searching');
    setTimeout(() => {
      const found = searchOpportunities({ query: combined });
      setResults(found);
      setPhase('results');
    }, 1100);
  }, [currentQuery]);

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
        {/* Top bar CTA for Sign-up */}
        <div className="opp-top-cta">
          <button
            onClick={() => setIsSignUpOpen(true)}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: 20, gap: 6, fontSize: '0.8rem' }}
          >
            <UserPlus style={{ width: 14, height: 14, color: 'var(--pf-blue)' }} />
            <span>Sign Up / Post a Job</span>
          </button>
        </div>

        {/* Greeting */}
        <div className="opp-greeting-wrap">
          <Logo size="lg" />
          <h1 className="opp-greeting-title">{t.home.title}</h1>
          <p className="opp-greeting-sub">
            Find cleaning, laundry, domestic piece jobs, casual work, full-time roles, tenders and contracts across Zambia.
          </p>

          {/* Example prompt chips */}
          <div className="opp-chips">
            {EXAMPLE_PROMPTS.map((p, i) => (
              <button
                key={p.prompt}
                className="opp-chip"
                onClick={() => { setQuery(p.prompt); runSearch(p.prompt); }}
                id={`opp-chip-${i}`}
              >
                {CHIP_ICONS[i % CHIP_ICONS.length]}
                {p.label}
              </button>
            ))}
          </div>

          {/* Popular Categories Shortcut */}
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--pf-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Instant piece-work searches
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 10, maxWidth: 640 }}>
              {POPULAR_QUICK_SEARCHES.map((cat) => (
                <button
                  key={cat.label}
                  type="button"
                  onClick={() => { setQuery(cat.query); runSearch(cat.query); }}
                  className="opp-chip"
                  style={{ fontSize: '0.8rem', padding: '5px 12px', background: 'var(--pf-surface-2)', border: '1px solid var(--pf-border)' }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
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
                placeholder="Try 'cleaning piece job', 'laundry', 'gardener' or 'Lusaka jobs'..."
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
        <SignUpModal isOpen={isSignUpOpen} onClose={() => setIsSignUpOpen(false)} />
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

        {/* Result cards */}
        {phase === 'results' && (
          <>
            <div className="opp-results-header">
              <div>
                <span className="opp-results-count">
                  {displayedResults.length} {displayedResults.length === 1 ? 'opportunity' : 'opportunities'} available
                </span>
                <span className="opp-illustrative-notice" style={{ marginLeft: 10 }}>
                  {t.home.illustrativeNotice}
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
                  Try switching to "All" or refine your query with terms like "cleaning", "laundry", or "domestic".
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

            {/* Follow-up input */}
            <div className="opp-followup-dock">
              <div className="opp-input-pill opp-followup-pill">
                <input
                  ref={followRef}
                  className="opp-input-field"
                  placeholder="Ask about an opportunity or refine (e.g. 'only in Lusaka' or 'daily pay')…"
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
                  aria-label="Refine search"
                >
                  <Send style={{ width: 16, height: 16 }} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Sign Up Modal */}
      <SignUpModal isOpen={isSignUpOpen} onClose={() => setIsSignUpOpen(false)} />
    </div>
  );
}

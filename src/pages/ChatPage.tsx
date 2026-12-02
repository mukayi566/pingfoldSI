// ============================================================
// PingFold – Direct Chatting Page
// Connects youth, employers, service clients, and Tag Along mentors
// Responsive: split-pane on desktop, list <-> thread on mobile
// ============================================================
import { useState, useRef, useEffect } from 'react';
import {
  Search, Send, ArrowLeft, MapPin, ShieldCheck, CheckCheck,
  Briefcase, Users, Sparkles, MessageCircle,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { routeAiQuery, type AiActionTarget } from '../utils/aiRouter';
import { SignUpModal } from '../components/SignUpModal';
import { MicroCourseSheet } from '../components/MicroCourseSheet';
import { PostServiceModal } from '../components/PostServiceModal';
import { TagAlongModal } from '../components/TagAlongModal';
import { LinkifiedText } from '../components/LinkifiedText';
import type { ChatThread, ChatThreadCategory } from '../types';

const CATEGORY_TABS: { id: 'all' | ChatThreadCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'job', label: 'Jobs & Gigs' },
  { id: 'service', label: 'Services' },
  { id: 'tag_along', label: 'Tag Along' },
];

const QUICK_REPLIES: Record<ChatThreadCategory, string[]> = {
  job: [
    "I'm available tomorrow at 08:00",
    'Can we confirm the ZMW pay rate?',
    'What exact area in Lusaka?',
  ],
  service: [
    'Are you free this Saturday?',
    'Can you share your rate in ZMW?',
    'Can we book a time slot?',
  ],
  tag_along: [
    'I will be there on time!',
    'Where should we meet?',
    'Thank you for mentoring me!',
  ],
};

function generateReply(thread: ChatThread, userText: string): string {
  const lower = userText.toLowerCase();
  if (lower.includes('price') || lower.includes('pay') || lower.includes('zmw') || lower.includes('how much') || lower.includes('rate')) {
    return `We can work within ${thread.subjectMeta || 'the listed ZMW rate'}. Payment is settled right after the job is done.`;
  }
  if (lower.includes('where') || lower.includes('location') || lower.includes('area') || lower.includes('meet')) {
    return `We're based around ${thread.location}. Let me know what time works best for you so we can share the exact landmark.`;
  }
  if (lower.includes('time') || lower.includes('tomorrow') || lower.includes('saturday') || lower.includes('available') || lower.includes('when')) {
    return `Sounds good! Let's lock that in. Please arrive 10 minutes early and message here if anything changes.`;
  }
  if (thread.category === 'tag_along') {
    return `Great! Bring closed shoes and water. Remember you'll earn +1 star on your PingFold profile once we complete this job together.`;
  }
  return `Thanks for your message! I've noted that down for "${thread.subjectTitle}". Let me know if you need any other details.`;
}

function getTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatPage() {
  const { state, dispatch, navigateTo, openBrowser } = useApp();
  const { chatThreads, activeChatThreadId } = state;

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ChatThreadCategory>('all');
  const [draft, setDraft] = useState('');
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);
  const [aiActions, setAiActions] = useState<AiActionTarget[]>(() => routeAiQuery('help').actions);
  const [modalOpen, setModalOpen] = useState<'signup' | 'courses' | 'post_service' | 'tag_along' | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread = chatThreads.find((t) => t.id === activeChatThreadId) ?? chatThreads[0] ?? null;

  const filteredThreads = chatThreads.filter((thread) => {
    const matchesCat = categoryFilter === 'all' || thread.category === categoryFilter;
    if (!matchesCat) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      thread.participantName.toLowerCase().includes(q) ||
      thread.subjectTitle.toLowerCase().includes(q) ||
      thread.location.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.id, activeThread?.messages.length, typingThreadId]);

  function selectThread(threadId: string) {
    dispatch({ type: 'SET_ACTIVE_CHAT', threadId });
    setMobileShowThread(true);
  }

  function handleSend(textToSend?: string) {
    const text = (textToSend ?? draft).trim();
    if (!text || !activeThread) return;

    const targetId = activeThread.id;
    dispatch({
      type: 'SEND_DIRECT_MESSAGE',
      threadId: targetId,
      message: {
        id: `dm-${Date.now()}`,
        sender: 'me',
        text,
        timestamp: getTimeLabel(),
        status: 'sent',
      },
    });
    if (!textToSend) setDraft('');

    // Simulated reply so user can test live conversation
    setTypingThreadId(targetId);
    setTimeout(() => {
      if (targetId === 'chat-pingfold-ai') {
        const res = routeAiQuery(text);
        setAiActions(res.actions);
        dispatch({
          type: 'SEND_DIRECT_MESSAGE',
          threadId: targetId,
          message: {
            id: `dm-${Date.now() + 1}`,
            sender: 'them',
            text: res.reply.replace(/\*\*/g, ''),
            timestamp: getTimeLabel(),
          },
        });
      } else {
        dispatch({
          type: 'SEND_DIRECT_MESSAGE',
          threadId: targetId,
          message: {
            id: `dm-${Date.now() + 1}`,
            sender: 'them',
            text: generateReply(activeThread, text),
            timestamp: getTimeLabel(),
          },
        });
      }
      setTypingThreadId((prev) => (prev === targetId ? null : prev));
    }, 650);
  }

  function runAiAction(act: AiActionTarget) {
    if (act.type === 'navigate') navigateTo(act.module);
    else if (act.type === 'modal') setModalOpen(act.modal);
    else if (act.type === 'tab') navigateTo('home');
    else if (act.type === 'browser') openBrowser(act.url, act.label);
  }

  const categoryIcon = (cat: ChatThreadCategory) => {
    if (cat === 'job') return <Briefcase style={{ width: 12, height: 12 }} />;
    if (cat === 'tag_along') return <Users style={{ width: 12, height: 12 }} />;
    return <Sparkles style={{ width: 12, height: 12 }} />;
  };

  return (
    <div className="chat-page-shell">
      {/* Left pane: Threads list */}
      <aside className={`chat-sidebar ${mobileShowThread ? 'mobile-hidden' : ''}`}>
        <div className="chat-sidebar-header">
          <div>
            <h1 className="chat-sidebar-title">Messages</h1>
            <p className="chat-sidebar-sub">Chat with employers, workers & mentors</p>
          </div>
        </div>

        {/* Search */}
        <div className="chat-search-wrap">
          <Search style={{ width: 14, height: 14, color: 'var(--pf-text-secondary)', flexShrink: 0 }} />
          <input
            type="text"
            className="chat-search-input"
            placeholder="Search people, jobs or locations…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search conversations"
          />
        </div>

        {/* Category pills */}
        <div className="chat-filter-row">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`chat-filter-pill ${categoryFilter === tab.id ? 'active' : ''}`}
              onClick={() => setCategoryFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Thread list */}
        <div className="chat-thread-list">
          {filteredThreads.length === 0 ? (
            <div className="chat-empty-list">
              <MessageCircle style={{ width: 28, height: 28, color: 'var(--pf-text-secondary)', margin: '0 auto 8px' }} />
              <p>No conversations match your filter.</p>
            </div>
          ) : (
            filteredThreads.map((thread) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              const isActive = activeThread?.id === thread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  className={`chat-thread-item ${isActive ? 'active' : ''}`}
                  onClick={() => selectThread(thread.id)}
                >
                  <div className="chat-avatar">
                    {thread.participantName[0].toUpperCase()}
                  </div>
                  <div className="chat-thread-body">
                    <div className="chat-thread-top">
                      <span className="chat-thread-name">{thread.participantName}</span>
                      <span className="chat-thread-time">{lastMsg?.timestamp ?? ''}</span>
                    </div>
                    <div className="chat-thread-subject">
                      {categoryIcon(thread.category)}
                      <span>{thread.subjectTitle}</span>
                    </div>
                    <div className="chat-thread-bottom">
                      <span className="chat-thread-preview">
                        {lastMsg ? (lastMsg.sender === 'me' ? `You: ${lastMsg.text}` : lastMsg.text) : 'Start a conversation…'}
                      </span>
                      {thread.unreadCount > 0 && (
                        <span className="chat-unread-badge">{thread.unreadCount}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right pane: Active conversation */}
      <section className={`chat-main ${!mobileShowThread ? 'mobile-hidden' : ''}`}>
        {activeThread ? (
          <>
            {/* Thread header */}
            <header className="chat-main-header">
              <button
                type="button"
                className="btn-icon chat-back-mobile"
                onClick={() => setMobileShowThread(false)}
                aria-label="Back to messages list"
              >
                <ArrowLeft style={{ width: 18, height: 18 }} />
              </button>

              <div className="chat-avatar chat-avatar--lg">
                {activeThread.participantName[0].toUpperCase()}
              </div>

              <div className="chat-header-info">
                <div className="chat-header-name-row">
                  <h2 className="chat-header-name">{activeThread.participantName}</h2>
                  {activeThread.verified && (
                    <span className="chat-verified-chip" title="Verified profile">
                      <ShieldCheck style={{ width: 12, height: 12 }} /> Verified
                    </span>
                  )}
                </div>
                <div className="chat-header-meta">
                  <span>{activeThread.participantRole}</span>
                  <span>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <MapPin style={{ width: 11, height: 11 }} /> {activeThread.location}
                  </span>
                </div>
              </div>
            </header>

            {/* Subject & safety strip */}
            <div className="chat-context-banner">
              <div className="chat-context-left">
                {categoryIcon(activeThread.category)}
                <strong>{activeThread.subjectTitle}</strong>
                {activeThread.subjectMeta && (
                  <span className="chat-context-meta">{activeThread.subjectMeta}</span>
                )}
              </div>
              <span className="chat-safety-note">
                Illustrative chat · Never pay upfront fees or share PINs
              </span>
            </div>

            {/* Messages area */}
            <div className="chat-messages-scroll">
              {activeThread.messages.length === 0 ? (
                <div className="chat-start-empty">
                  <p>Say hello to <strong>{activeThread.participantName}</strong> about <em>{activeThread.subjectTitle}</em>.</p>
                </div>
              ) : (
                activeThread.messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`chat-bubble-row ${msg.sender === 'me' ? 'chat-bubble-row--me' : 'chat-bubble-row--them'}`}
                  >
                    <div className={`chat-bubble ${msg.sender === 'me' ? 'chat-bubble--me' : 'chat-bubble--them'}`}>
                      <p className="chat-bubble-text"><LinkifiedText text={msg.text} /></p>
                      <div className="chat-bubble-meta">
                        <span>{msg.timestamp}</span>
                        {msg.sender === 'me' && (
                          <CheckCheck style={{ width: 12, height: 12, opacity: msg.status === 'read' ? 1 : 0.6 }} />
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}

              {typingThreadId === activeThread.id && (
                <div className="chat-bubble-row chat-bubble-row--them">
                  <div className="chat-bubble chat-bubble--them chat-typing-bubble">
                    <span className="chat-dot" />
                    <span className="chat-dot" />
                    <span className="chat-dot" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* AI Action shortcuts when chatting with PingFold AI */}
            {activeThread.id === 'chat-pingfold-ai' && aiActions.length > 0 && (
              <div className="chat-ai-actions-bar">
                {aiActions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    className="ai-action-chip"
                    onClick={() => runAiAction(act)}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            )}

            {/* Quick reply chips */}
            <div className="chat-quick-replies">
              {(activeThread.id === 'chat-pingfold-ai'
                ? ['Find cleaning piece jobs', 'Open Collaborations', 'Free courses', 'Open Shield', 'Open Pay', 'Employer TPIN']
                : QUICK_REPLIES[activeThread.category]
              ).map((qr) => (
                <button
                  key={qr}
                  type="button"
                  className="chat-quick-chip"
                  onClick={() => handleSend(qr)}
                >
                  {qr}
                </button>
              ))}
            </div>

            {/* Composer */}
            <form
              className="chat-composer"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
            >
              <input
                type="text"
                className="chat-composer-input"
                placeholder={`Message ${activeThread.participantName}…`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                aria-label="Type a message"
              />
              <button
                type="submit"
                className="opp-send-btn"
                disabled={!draft.trim()}
                aria-label="Send message"
              >
                <Send style={{ width: 16, height: 16 }} />
              </button>
            </form>
          </>
        ) : (
          <div className="chat-empty-state">
            <MessageCircle style={{ width: 42, height: 42, color: 'var(--pf-blue)' }} />
            <h3>Select a conversation</h3>
            <p>Choose a thread on the left to start chatting.</p>
          </div>
        )}
      </section>

      {/* Modals launchable directly from PingFold AI chat */}
      <SignUpModal isOpen={modalOpen === 'signup'} onClose={() => setModalOpen(null)} />
      <MicroCourseSheet isOpen={modalOpen === 'courses'} onClose={() => setModalOpen(null)} />
      <PostServiceModal isOpen={modalOpen === 'post_service'} onClose={() => setModalOpen(null)} />
      <TagAlongModal isOpen={modalOpen === 'tag_along'} onClose={() => setModalOpen(null)} mode="request" />
    </div>
  );
}


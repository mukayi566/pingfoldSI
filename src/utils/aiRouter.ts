// ============================================================
// PingFold – Unified AI Assistant Router
// Lets users chat with AI and access every page & feature:
//   Opportunities, Youth Services, Micro-Courses, Tag Along,
//   Collaborations, Messages, Business, Pay, Shield,
//   Connectors, Activity, Settings, and Sign-Up (TPIN)
// ============================================================
import { searchOpportunities, type Opportunity } from '../data/opportunitiesData';
import {
  MICRO_COURSES,
  searchServicePosts,
  ILLUSTRATIVE_SERVICE_POSTS,
} from '../data/microCoursesData';
import { ILLUSTRATIVE_COLLABORATIONS } from '../data/collaborationsData';
import type {
  AppModule,
  CollaborationPost,
  MicroCourse,
  ServicePost,
} from '../types';

export type AiActionTarget =
  | { type: 'navigate'; module: AppModule; label: string }
  | { type: 'modal'; modal: 'signup' | 'courses' | 'post_service' | 'tag_along'; label: string }
  | { type: 'tab'; tab: 'services'; label: string }
  | { type: 'browser'; url: string; label: string };

export interface AiChatResponse {
  reply: string;
  actions: AiActionTarget[];
  opportunities: Opportunity[];
  services: ServicePost[];
  collaborations: CollaborationPost[];
  courses: MicroCourse[];
  autoOpenUrl?: string;
}

const ALL_PAGE_ACTIONS: AiActionTarget[] = [
  { type: 'navigate', module: 'collaborations', label: '🤝 Collaborations' },
  { type: 'navigate', module: 'messages', label: '💬 Messages' },
  { type: 'navigate', module: 'profile', label: '🪪 Profiles' },
  { type: 'modal', modal: 'post_service', label: '📣 Post My Service' },
  { type: 'modal', modal: 'courses', label: '🎓 Free Courses' },
  { type: 'modal', modal: 'tag_along', label: '👥 Tag Along' },
  { type: 'navigate', module: 'business', label: '🏢 Business' },
  { type: 'navigate', module: 'pay', label: '💳 Pay' },
  { type: 'navigate', module: 'shield', label: '🛡️ Shield' },
  { type: 'navigate', module: 'connectors', label: '🏦 Connectors' },
  { type: 'navigate', module: 'activity', label: '🕒 Activity' },
  { type: 'navigate', module: 'settings', label: '⚙️ Settings' },
  { type: 'modal', modal: 'signup', label: '🪪 Sign Up / TPIN' },
];

export function routeAiQuery(rawQuery: string): AiChatResponse {
  const q = rawQuery.trim();
  const lower = q.toLowerCase();

  // 0. Direct URL / website request -> Open in PingFold Web Browser
  const urlMatch = q.match(/(https?:\/\/[^\s]+|www\.[^\s]+)/i);
  if (urlMatch) {
    const rawUrl = urlMatch[0].replace(/[.,!?;:)]+$/, '');
    const normalizedUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    return {
      reply: `You can open ${normalizedUrl} directly in the PingFold Web Browser or check it with PingFold Shield first.`,
      actions: [
        { type: 'browser', url: normalizedUrl, label: `🌐 Open ${rawUrl.replace(/^https?:\/\//i, '').slice(0, 32)}` },
        { type: 'navigate', module: 'shield', label: '🛡️ Check Link in Shield' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 1. Collaborations (B2B, B2I, I2I)
  if (
    /\b(collab|collaborate|collaboration|partner|partnership|b2b|team up|joint)\b/.test(lower)
  ) {
    const matched = ILLUSTRATIVE_COLLABORATIONS.filter(
      (c) =>
        lower.includes('collab') ||
        lower.includes('partner') ||
        c.title.toLowerCase().includes(lower) ||
        c.category.toLowerCase().includes(lower)
    );
    return {
      reply:
        'Here are active **Collaborations** across Zambia (Business ↔ Business, Business ↔ Individual, and Individual ↔ Individual). You can also open the full Collaborations page to filter, post your own, or chat directly with partners.',
      actions: [
        { type: 'navigate', module: 'collaborations', label: '🤝 Open Collaborations Page' },
        { type: 'navigate', module: 'messages', label: '💬 Open Messages' },
      ],
      opportunities: [],
      services: [],
      collaborations: matched.slice(0, 3),
      courses: [],
    };
  }

  // 2. Direct Messages / Chatting Page
  if (/\b(message|messages|inbox|chat page|dm|reply|conversation)\b/.test(lower)) {
    return {
      reply:
        'You can view and reply to employers, service clients, and Tag Along mentors on the **Messages** page. Click below to open your inbox.',
      actions: [
        { type: 'navigate', module: 'messages', label: '💬 Open Messages Page' },
        { type: 'navigate', module: 'collaborations', label: '🤝 Browse Collaborations' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 3. Tag Along
  if (/\b(tag along|tagalong|mentor|mentee|shadow|pair)\b/.test(lower)) {
    return {
      reply:
        '**Tag Along** pairs uncertified youth with certified or experienced workers so you can learn on real jobs, earn a share of the pay, and build stars on your profile.',
      actions: [
        { type: 'modal', modal: 'tag_along', label: '👥 Open Tag Along' },
        { type: 'modal', modal: 'courses', label: '🎓 Take a Free Course' },
        { type: 'navigate', module: 'messages', label: '💬 Chat with Mentors' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 4. Free Micro-Courses
  if (/\b(course|courses|learn|training|certificate|no certificate|study|upskill)\b/.test(lower)) {
    const matchedCourses = MICRO_COURSES.filter(
      (c) =>
        lower.includes(c.category) ||
        c.title.toLowerCase().split(' ').some((w) => w.length > 3 && lower.includes(w))
    );
    return {
      reply:
        'No certificate? PingFold offers **free short micro-courses** that award a verified badge and stars on your profile. Pick a course below or browse all courses.',
      actions: [
        { type: 'modal', modal: 'courses', label: '🎓 Browse All Free Courses' },
        { type: 'modal', modal: 'tag_along', label: '👥 Try Tag Along' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: matchedCourses.length > 0 ? matchedCourses : MICRO_COURSES.slice(0, 3),
    };
  }

  // 5. Post My Service (DistroKid model)
  if (/\b(post my service|post service|sell my|offer service|distrokid|advertise my|hair salon|my salon)\b/.test(lower)) {
    return {
      reply:
        'With PingFold **Post My Service** (DistroKid-style), you create your own service card with your ZMW rates, availability, and location so nearby clients find and book you directly.',
      actions: [
        { type: 'modal', modal: 'post_service', label: '📣 Post My Service Now' },
        { type: 'tab', tab: 'services', label: '👀 Browse Worker Services' },
        { type: 'modal', modal: 'courses', label: '🎓 Earn a Course Badge' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 6. Browse Youth Services / Workers
  if (/\b(worker|workers|braid|braiding|salon|hair|stylist|browse service|service post)\b/.test(lower)) {
    const matchedServices = searchServicePosts(q);
    return {
      reply:
        'Here are **youth service providers** available near you. You can message any worker directly or post your own service.',
      actions: [
        { type: 'tab', tab: 'services', label: '👥 View All Workers' },
        { type: 'modal', modal: 'post_service', label: '📣 Post My Service' },
        { type: 'navigate', module: 'messages', label: '💬 Open Messages' },
      ],
      opportunities: [],
      services: matchedServices.length > 0 ? matchedServices.slice(0, 4) : ILLUSTRATIVE_SERVICE_POSTS.slice(0, 3),
      collaborations: [],
      courses: [],
    };
  }

  // 7. Shield (Scam / Fraud / Link check)
  if (/\b(shield|scam|fraud|suspicious|phishing|verify link|fake|sms|whatsapp check)\b/.test(lower)) {
    return {
      reply:
        '**PingFold Shield** checks suspicious SMS, WhatsApp messages, payment requests, and links for scam indicators in English, Bemba, and Nyanja.',
      actions: [
        { type: 'navigate', module: 'shield', label: '🛡️ Open PingFold Shield' },
        { type: 'navigate', module: 'business', label: '🏢 Open Business Hub' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 8. Pay
  if (/\b(pay|payment|send money|transfer|zmw transfer|invoice pay)\b/.test(lower) && !/\b(daily pay|per day|pay rate)\b/.test(lower)) {
    return {
      reply:
        '**PingFold Pay** lets employers and businesses prepare, validate, and execute ZMW payments safely with recipient verification.',
      actions: [
        { type: 'navigate', module: 'pay', label: '💳 Open PingFold Pay' },
        { type: 'navigate', module: 'connectors', label: '🏦 Bank Connectors' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 9. Bank Connectors
  if (/\b(connector|connectors|bank|absa|zanaco|fnb|stanbic|link bank|account)\b/.test(lower)) {
    return {
      reply:
        '**Bank Connectors** connects your business bank accounts (Absa, Zanaco, FNB, Stanbic) for balance sync, statements, and instant payments.',
      actions: [
        { type: 'navigate', module: 'connectors', label: '🏦 Open Bank Connectors' },
        { type: 'navigate', module: 'business', label: '🏢 Open Business Hub' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 10. Business (Cash flow, reconciliation, loan readiness)
  if (/\b(business|reconcil|cash flow|loan|credit|sme|employer tools)\b/.test(lower)) {
    return {
      reply:
        '**PingFold Business** gives employers and SMEs order reconciliation, cash flow analysis, loan readiness checks, and quick access to Pay, Shield, and Connectors.',
      actions: [
        { type: 'navigate', module: 'business', label: '🏢 Open Business Page' },
        { type: 'navigate', module: 'pay', label: '💳 Pay' },
        { type: 'navigate', module: 'shield', label: '🛡️ Shield' },
        { type: 'navigate', module: 'connectors', label: '🏦 Connectors' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 11. Activity & Audit Log
  if (/\b(activity|history|audit|log|logs|transactions)\b/.test(lower)) {
    return {
      reply:
        'Your **Activity** page shows all recent actions, payment validations, Shield checks, and audit events.',
      actions: [{ type: 'navigate', module: 'activity', label: '🕒 Open Activity Page' }],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 12. Settings & Language
  if (/\b(setting|settings|language|bemba|nyanja|english|limit|preferences)\b/.test(lower)) {
    return {
      reply:
        'You can change your language (English, Bemba, Nyanja), payment limits, and AI assistance level in **Settings**.',
      actions: [{ type: 'navigate', module: 'settings', label: '⚙️ Open Settings Page' }],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 13. Profiles (User, Business, Company)
  if (/\b(profile|profiles|my profile|company profile|business profile|account details)\b/.test(lower)) {
    return {
      reply:
        'Every user, business, and company on PingFold has a **Profile** showing star ratings, badges, ZRA TPIN verification, skills, completed courses, and Tag Along status.',
      actions: [
        { type: 'navigate', module: 'profile', label: '🪪 Open Profile Page' },
        { type: 'modal', modal: 'signup', label: '✨ Create / Switch Profile' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 14. Sign Up / Employer ZRA TPIN
  if (/\b(sign up|signup|register|tpin|zra|create account|post a job|post job)\b/.test(lower)) {
    return {
      reply:
        'You can register as a **Job Seeker**, **Employer**, or **Both**. Note: Employers posting jobs need a valid **10-digit TPIN from ZRA** (Zambia Revenue Authority).',
      actions: [
        { type: 'modal', modal: 'signup', label: '🪪 Open Sign Up / Employer TPIN' },
        { type: 'modal', modal: 'post_service', label: '📣 Post My Service (Youth)' },
      ],
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 14. Help / "What can you do?" / Greeting
  if (/^(hi|hello|hey|help|menu|features|what can you do|all pages|navigate)\b/i.test(lower)) {
    return {
      reply:
        'I’m **PingFold AI**. Ask me for any piece job, formal job, or tender — or jump directly to any PingFold page or tool using the buttons below:',
      actions: ALL_PAGE_ACTIONS,
      opportunities: [],
      services: [],
      collaborations: [],
      courses: [],
    };
  }

  // 15. Default: Search Opportunities + matching Services
  const foundOpps = searchOpportunities({ query: q });
  const foundServices = searchServicePosts(q).slice(0, 2);

  if (foundOpps.length > 0 || foundServices.length > 0) {
    return {
      reply: `I found **${foundOpps.length} opportunities**${foundServices.length > 0 ? ` and **${foundServices.length} youth service providers**` : ''} matching "${q}". You can also explore Collaborations, Free Courses, or open any PingFold tool below.`,
      actions: [
        { type: 'modal', modal: 'courses', label: '🎓 Free Courses' },
        { type: 'modal', modal: 'tag_along', label: '👥 Tag Along' },
        { type: 'navigate', module: 'collaborations', label: '🤝 Collaborations' },
        { type: 'navigate', module: 'messages', label: '💬 Messages' },
      ],
      opportunities: foundOpps,
      services: foundServices,
      collaborations: [],
      courses: [],
    };
  }

  // Fallback when nothing specific matched
  return {
    reply: `I didn't find an exact job match for "${q}", but I can open any PingFold page or feature for you — try searching "cleaning", "laundry", "collaborations", "free courses", "shield", or pick a shortcut below:`,
    actions: ALL_PAGE_ACTIONS,
    opportunities: [],
    services: [],
    collaborations: [],
    courses: [],
  };
}

const VALID_MODULES = new Set<AppModule>([
  'home', 'collaborations', 'messages', 'profile', 'shield',
  'pay', 'business', 'connectors', 'activity', 'settings', 'admin',
]);

const VALID_MODALS = new Set(['signup', 'courses', 'post_service', 'tag_along']);

function sanitizeActions(raw: unknown): AiActionTarget[] {
  if (!Array.isArray(raw)) return [];
  const valid: AiActionTarget[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const a = item as Record<string, unknown>;
    const label = typeof a.label === 'string' && a.label.trim() ? a.label.trim() : '';
    if (!label) continue;

    if (a.type === 'navigate' && typeof a.module === 'string' && VALID_MODULES.has(a.module as AppModule)) {
      valid.push({ type: 'navigate', module: a.module as AppModule, label });
    } else if (a.type === 'modal' && typeof a.modal === 'string' && VALID_MODALS.has(a.modal)) {
      valid.push({ type: 'modal', modal: a.modal as 'signup' | 'courses' | 'post_service' | 'tag_along', label });
    } else if (a.type === 'tab' && a.tab === 'services') {
      valid.push({ type: 'tab', tab: 'services', label });
    } else if (a.type === 'browser' && typeof a.url === 'string' && /^https?:\/\//i.test(a.url)) {
      valid.push({ type: 'browser', url: a.url, label });
    }
  }
  return valid;
}

export async function askMainAgent(
  rawQuery: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
): Promise<AiChatResponse> {
  const local = routeAiQuery(rawQuery);
  try {
    const response = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: rawQuery, history }),
    });
    if (!response.ok) {
      return local;
    }
    const data = (await response.json()) as {
      reply?: string;
      actions?: unknown;
      autoOpenUrl?: string;
    };
    const aiActions = sanitizeActions(data.actions);
    return {
      ...local,
      reply: typeof data.reply === 'string' && data.reply.trim() ? data.reply : local.reply,
      actions: aiActions.length > 0 ? aiActions : local.actions,
      autoOpenUrl: typeof data.autoOpenUrl === 'string' && /^https?:\/\//i.test(data.autoOpenUrl)
        ? data.autoOpenUrl
        : undefined,
    };
  } catch {
    return local;
  }
}


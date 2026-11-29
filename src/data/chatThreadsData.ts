// ============================================================
// PingFold – Illustrative Direct Chat Threads
// Connects youth, employers, service clients, and Tag Along mentors
// ============================================================
import type { ChatThread } from '../types';

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'chat-pingfold-ai',
    participantName: 'PingFold AI Assistant',
    participantRole: '✨ AI Guide · Access All Pages',
    location: 'All of Zambia',
    category: 'service',
    subjectTitle: 'Ask AI for jobs, courses, collaborations, Shield, Pay & more',
    subjectMeta: 'Always online',
    verified: true,
    unreadCount: 0,
    messages: [
      {
        id: 'm-ai-1',
        sender: 'them',
        text: 'Hello! I am PingFold AI. Ask me to find piece jobs, free courses, Tag Along mentors, Collaborations, or open any page (Business, Pay, Shield, Connectors, Activity, Settings).',
        timestamp: 'Now',
      },
    ],
  },
  {
    id: 'chat-cleanstar',
    participantName: 'CleanStar Domestic Services',
    participantRole: 'Employer · ZRA TPIN Verified',
    location: 'Kabulonga, Lusaka',
    category: 'job',
    subjectTitle: 'House Cleaner – Daily/Weekly Slots',
    subjectMeta: 'K150–350 / day',
    verified: true,
    unreadCount: 1,
    messages: [
      {
        id: 'm1',
        sender: 'them',
        text: 'Hello! Thanks for showing interest in our Kabulonga house cleaning slot. Are you available this week?',
        timestamp: '09:15',
      },
      {
        id: 'm2',
        sender: 'me',
        text: 'Good morning! Yes, I am available Monday to Saturday from 08:00. I also completed the PingFold Cleaning Basics course.',
        timestamp: '09:18',
        status: 'read',
      },
      {
        id: 'm3',
        sender: 'them',
        text: 'Great! We pay K250 for a full day, same-day mobile money or cash. Can you start in Kabulonga tomorrow at 08:00?',
        timestamp: '09:22',
      },
    ],
  },
  {
    id: 'chat-mrs-banda',
    participantName: 'Mrs. Banda',
    participantRole: '🤝 Tag Along Mentor · 4.8⭐',
    location: 'Ibex Hill, Lusaka',
    category: 'tag_along',
    subjectTitle: 'Tag Along – Domestic Cleaning & Laundry',
    subjectMeta: 'Certified Lead + Learner',
    verified: true,
    unreadCount: 1,
    messages: [
      {
        id: 'm4',
        sender: 'them',
        text: 'Hi! I approved your Tag Along request. I have a big 4-bedroom cleaning job in Ibex Hill on Thursday.',
        timestamp: 'Yesterday',
      },
      {
        id: 'm5',
        sender: 'them',
        text: 'Come along at 07:45 by Ibex Hill Spar. Your share is K120 plus +1 star on your profile after we finish!',
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'chat-natasha-hair',
    participantName: 'Natasha K.',
    participantRole: 'Hair Stylist · 3.5⭐',
    location: 'Chelston, Lusaka',
    category: 'service',
    subjectTitle: 'Hair Braiding & Styling – Chelston',
    subjectMeta: 'K80–450 / session',
    verified: false,
    unreadCount: 0,
    messages: [
      {
        id: 'm6',
        sender: 'me',
        text: 'Hi Natasha, how much for medium box braids this Saturday?',
        timestamp: 'Mon',
        status: 'read',
      },
      {
        id: 'm7',
        sender: 'them',
        text: 'Hello! Medium box braids are K250 if you bring your own hairpiece, or K320 all inclusive. Saturday 10:00 is open!',
        timestamp: 'Mon',
      },
    ],
  },
  {
    id: 'chat-bupe-garden',
    participantName: 'Bupe N.',
    participantRole: '🟡 Trusted Pro · 5.0⭐',
    location: 'Woodlands, Lusaka',
    category: 'service',
    subjectTitle: 'Gardening & Landscaping – Lusaka',
    subjectMeta: 'K120–400 / day',
    verified: true,
    unreadCount: 0,
    messages: [
      {
        id: 'm8',
        sender: 'them',
        text: 'Good afternoon! I can come inspect your yard in Woodlands on Wednesday morning and give an exact quote.',
        timestamp: 'Sun',
      },
    ],
  },
];


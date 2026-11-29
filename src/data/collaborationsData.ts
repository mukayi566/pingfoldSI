// ============================================================
// PingFold – Illustrative Collaborations Data
// Supports:
//   - Business <-> Business (B2B)
//   - Business <-> Individual (B2I)
//   - Individual <-> Individual (I2I)
// ============================================================
import type { CollaborationPost } from '../types';

export const ILLUSTRATIVE_COLLABORATIONS: CollaborationPost[] = [
  // ── BUSINESS <-> BUSINESS ─────────────────────────────────
  {
    id: 'collab-b2b-1',
    mode: 'business_business',
    title: 'Event Catering Co. Seeking Tent & Decor Partner',
    initiatorName: 'ZedFeast Catering Ltd',
    initiatorType: 'business',
    location: 'Lusaka, Zambia',
    category: 'Events & Catering',
    lookingFor: 'Tent, chairs & sound equipment rental business for joint wedding & corporate packages',
    terms: 'Joint client invoicing · 60/40 package split',
    description:
      'We handle food and servers for 50–300 guest events across Lusaka and want a reliable local rental company to bundle tents, chairs, and PA systems on a steady referral & joint-contract basis.',
    skillsNeeded: ['Event Setup', 'Tents & Chairs', 'Logistics'],
    verifiedTpin: true,
    postedAt: '2026-11-28',
    illustrative: true,
  },
  {
    id: 'collab-b2b-2',
    mode: 'business_business',
    title: 'Cleaning Agency + Laundry Drop-Off Hub Partnership',
    initiatorName: 'CleanStar Domestic Services',
    initiatorType: 'business',
    location: 'Kabulonga, Lusaka',
    category: 'Cleaning & Laundry',
    lookingFor: 'Commercial laundry & dry-cleaning shop to handle bulk client linen & curtains',
    terms: 'Monthly wholesale rate · Weekly pickup & drop-off',
    description:
      'Our residential & office cleaning teams get frequent requests for heavy duvet, curtain, and suit cleaning. Looking to partner with an established laundry business in Lusaka.',
    skillsNeeded: ['Commercial Washing', 'Dry Cleaning', 'Pickup/Delivery'],
    verifiedTpin: true,
    postedAt: '2026-11-26',
    illustrative: true,
  },

  // ── BUSINESS <-> INDIVIDUAL ───────────────────────────────
  {
    id: 'collab-b2i-1',
    mode: 'business_individual',
    title: 'Beauty Salon Offering Chair & Client Split to Hair Braiders',
    initiatorName: 'GlowUp Salon & Spa',
    initiatorType: 'business',
    location: 'Woodlands, Lusaka',
    category: 'Hair & Beauty',
    lookingFor: 'Skilled youth hair braiders (certificate optional, micro-course or portfolio welcome)',
    terms: '70/30 commission split (70% to stylist) · Walk-in clients provided',
    description:
      'We have 2 open styling stations in our Woodlands salon. Bring your braiding skills and comb kit — we provide the chair, electricity, Wi-Fi, and walk-in customers.',
    skillsNeeded: ['Box Braids', 'Cornrows', 'Customer Service'],
    verifiedTpin: true,
    postedAt: '2026-11-29',
    illustrative: true,
  },
  {
    id: 'collab-b2i-2',
    mode: 'business_individual',
    title: 'Local Grocery Store Seeking Independent Delivery Riders',
    initiatorName: 'FreshMart Mini-Grocer',
    initiatorType: 'business',
    location: 'Kitwe, Copperbelt',
    category: 'Delivery & Logistics',
    lookingFor: 'Individual with bicycle or motorbike for same-day neighbourhood deliveries',
    terms: 'K25–K45 per drop + tips · Daily mobile money payout',
    description:
      'Partner with our Kitwe store to deliver customer orders within 5km. Flexible hours — accept deliveries on days you are available.',
    skillsNeeded: ['Bicycle/Motorbike', 'Time Management', 'Mobile Money'],
    verifiedTpin: true,
    postedAt: '2026-11-27',
    illustrative: true,
  },

  // ── INDIVIDUAL <-> INDIVIDUAL ─────────────────────────────
  {
    id: 'collab-i2i-1',
    mode: 'individual_individual',
    title: 'House Cleaner Looking for a Partner for Big Deep-Clean Jobs',
    initiatorName: 'Chanda M.',
    initiatorType: 'individual',
    location: 'Chelston, Lusaka',
    category: 'Cleaning',
    lookingFor: '1 reliable individual to team up on 4–5 bedroom move-in/move-out cleans',
    terms: '50/50 equal pay split (usually K200–K300 each per day)',
    description:
      'I get frequent requests for large house deep cleans that are too much for one person in a day. Looking for a trustworthy partner in Lusaka so we can finish faster and take more jobs.',
    skillsNeeded: ['Deep Cleaning', 'Window Washing', 'Punctuality'],
    stars: 4.5,
    postedAt: '2026-11-28',
    illustrative: true,
  },
  {
    id: 'collab-i2i-2',
    mode: 'individual_individual',
    title: 'Plumber Seeking Painter / Tiler for Home Renovation Team',
    initiatorName: 'Kasonde M.',
    initiatorType: 'individual',
    location: 'Ndola, Copperbelt',
    category: 'Fundi & Trades',
    lookingFor: 'Independent painter or tiler to pitch together on residential bathroom & kitchen jobs',
    terms: 'Split labour by trade · Share transport costs',
    description:
      'Clients often ask if I know a good tiler or painter after I fix their pipes. Let us team up, recommend each other, and bid on full room renovations together.',
    skillsNeeded: ['Tiling', 'Interior Painting', 'Quoting'],
    stars: 3.8,
    postedAt: '2026-11-25',
    illustrative: true,
  },
];


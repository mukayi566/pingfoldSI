// ============================================================
// PingFold – Illustrative Opportunity Data (seed)
// Label: "Illustrative, not verified live vacancies"
// Covers: piece jobs, casual work, gigs, formal jobs, tenders,
//         contracts, internships across Zambia
// ============================================================

export type OpportunityType = 'job' | 'gig' | 'tender' | 'contract' | 'internship';

export interface Opportunity {
  id: string;
  title: string;
  organisation: string;
  location: string;
  type: OpportunityType;
  tags: OpportunityType[];
  /** Searchable keywords – used in relevance scoring */
  keywords: string[];
  payMin: number;
  payMax: number;
  /** Pay period: 'per_job' | 'per_day' | 'per_month' | 'contract_total' */
  payPeriod: 'per_job' | 'per_day' | 'per_month' | 'contract_total';
  currency: 'ZMW';
  matchScore: number; // 0–100
  description: string;
  requirements: string[];
  deadline?: string;
  postedAt: string;
  illustrative: true; // always true until real data is connected
}

export const ILLUSTRATIVE_OPPORTUNITIES: Opportunity[] = [

  // ── CLEANING ────────────────────────────────────────────────
  {
    id: 'opp-c001',
    title: 'House Cleaner – Daily/Weekly Slots',
    organisation: 'CleanStar Domestic Services',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['cleaning', 'cleaner', 'clean', 'house', 'domestic', 'maid', 'housekeeping', 'sweep', 'mop', 'piece job', 'casual'],
    payMin: 150,
    payMax: 350,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 95,
    description: 'We need reliable house cleaners for residential clients in Lusaka (Kabulonga, Ibex Hill, Roma). Jobs are flexible — full day or half day. Paid same day.',
    requirements: ['Experience in domestic cleaning', 'Honest & reliable', 'Own cleaning equipment a plus'],
    postedAt: '2026-11-06',
    illustrative: true,
  },
  {
    id: 'opp-c002',
    title: 'Office Cleaning – Morning Shift',
    organisation: 'BrightSpace Facilities Management',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['cleaning', 'office', 'cleaner', 'janitorial', 'sanitation', 'sweep', 'mop', 'piece job', 'casual', 'morning'],
    payMin: 180,
    payMax: 250,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 92,
    description: 'Morning office cleaning (5am–8am) for CBD office blocks. Duties include vacuuming, mopping, restrooms, trash removal. 5 days a week. Paid weekly.',
    requirements: ['Previous cleaning experience', 'Punctual', 'Must be available 5am'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-c003',
    title: 'Hospital Ward Cleaner (Casual)',
    organisation: 'Levy Mwanawasa University Teaching Hospital',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['cleaning', 'cleaner', 'hospital', 'ward', 'sanitation', 'casual', 'piece job', 'health'],
    payMin: 200,
    payMax: 300,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 88,
    description: 'Ward cleaners needed for 8-hour casual shifts at hospital. Must follow infection-control protocols. PPE provided. Daily payment available.',
    requirements: ['Basic literacy', 'Willingness to follow hygiene protocols', 'No criminal record'],
    postedAt: '2026-11-04',
    illustrative: true,
  },
  {
    id: 'opp-c004',
    title: 'Cleaning Services Tender – Hospital Complex',
    organisation: 'University Teaching Hospital',
    location: 'Lusaka, Zambia',
    type: 'tender',
    tags: ['tender'],
    keywords: ['cleaning', 'tender', 'hospital', 'sanitation', 'contract', 'janitorial', 'company'],
    payMin: 60000,
    payMax: 150000,
    payPeriod: 'contract_total',
    currency: 'ZMW',
    matchScore: 72,
    description: 'Annual cleaning and sanitation services contract for the UTH main campus and outlying buildings. For registered companies with staff.',
    requirements: ['Registered company', 'Health & safety certification', 'At least 20 staff'],
    deadline: '2026-11-28',
    postedAt: '2026-10-10',
    illustrative: true,
  },
  {
    id: 'opp-c005',
    title: 'Car Wash Attendant – Busy Forecourt',
    organisation: 'Wash & Go Auto Spa',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['car wash', 'car', 'wash', 'cleaning', 'detailing', 'piece job', 'casual', 'vehicle'],
    payMin: 100,
    payMax: 200,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 85,
    description: 'Busy car wash near Manda Hill needs wash attendants. Paid per car washed — average 15–25 cars per day. Tips possible. Flexible hours.',
    requirements: ['Physically fit', 'Friendly customer manner', 'Own change of clothes'],
    postedAt: '2026-11-06',
    illustrative: true,
  },

  // ── LAUNDRY ────────────────────────────────────────────────
  {
    id: 'opp-l001',
    title: 'Laundry & Ironing – Residential Clients',
    organisation: 'FreshPress Laundry Services',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['laundry', 'washing', 'ironing', 'clothes', 'piece job', 'domestic', 'casual', 'washing clothes', 'pressing', 'laundress'],
    payMin: 100,
    payMax: 300,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 96,
    description: 'Take on laundry and ironing jobs from households in your area. Set your own schedule. We connect you to clients. Paid per bag/load. Great for stay-at-home earners.',
    requirements: ['Experience hand-washing or machine-washing', 'Iron and ironing board (or client provides)', 'Reliable & careful with clothes'],
    postedAt: '2026-11-06',
    illustrative: true,
  },
  {
    id: 'opp-l002',
    title: 'Laundry Sorter & Washer – Hotel Linen',
    organisation: 'Taj Pamodzi Hotel',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['laundry', 'washing', 'hotel', 'linen', 'piece job', 'casual', 'sorter', 'sheets', 'towels'],
    payMin: 180,
    payMax: 260,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 90,
    description: 'Hotel laundry room needs casual sorters and machine operators for linen (sheets, towels, uniforms). Early morning or late-night shifts. Transport provided.',
    requirements: ['Previous laundry or hotel housekeeping experience', 'Available on short notice', 'Team player'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-l003',
    title: 'Mobile Laundry Operative – Collection & Delivery',
    organisation: 'SpinCycle Zambia',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['laundry', 'delivery', 'collection', 'washing', 'piece job', 'pickup', 'mobile', 'casual'],
    payMin: 80,
    payMax: 150,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 86,
    description: 'Collect dirty laundry, deliver to our facility, return clean items. Paid per delivery run. Ideal if you have a bicycle or motorbike.',
    requirements: ['Bicycle or motorbike (or willing to walk short distances)', 'Smartphone for the app', 'Honest & careful'],
    postedAt: '2026-11-04',
    illustrative: true,
  },

  // ── GARDENING / LANDSCAPING ──────────────────────────────────
  {
    id: 'opp-g001',
    title: 'Garden Gardener – Piece Work',
    organisation: 'GreenThumb Landscaping',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['garden', 'gardening', 'gardener', 'grass', 'lawn', 'cutting', 'mowing', 'trimming', 'piece job', 'casual', 'landscaping', 'outdoor'],
    payMin: 120,
    payMax: 300,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 94,
    description: 'Residential and commercial garden piece jobs. Grass cutting, hedge trimming, flower bed weeding. Clients in Kabulonga, Roma, Woodlands. Tools sometimes provided.',
    requirements: ['Experience in garden work', 'Physically fit', 'Own basic tools a plus'],
    postedAt: '2026-11-06',
    illustrative: true,
  },
  {
    id: 'opp-g002',
    title: 'Landscaping Casual Worker – New Estate',
    organisation: 'Roma Park Developers',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['landscaping', 'garden', 'casual', 'grass', 'digging', 'outdoor', 'construction', 'piece job', 'labourer'],
    payMin: 150,
    payMax: 220,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 88,
    description: 'Help prepare and landscape grounds at new housing estate. Duties: grass planting, pathway stone laying, flower bed setup. Daily paid.',
    requirements: ['Physically fit', 'Comfortable working outdoors', 'No formal qualifications required'],
    postedAt: '2026-11-03',
    illustrative: true,
  },

  // ── SECURITY / GUARDING ─────────────────────────────────────
  {
    id: 'opp-s001',
    title: 'Casual Security Guard – Event Cover',
    organisation: 'Eagle Eye Security Services',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['security', 'guard', 'security guard', 'watchman', 'casual', 'event', 'piece job', 'night', 'patrol'],
    payMin: 180,
    payMax: 300,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 91,
    description: 'Casual security guards needed for weekend events, weddings, church functions, and corporate events. 8–12 hour shifts. Paid after each event.',
    requirements: ['Previous security experience preferred', 'Must be sober on duty', 'Smart appearance', '18+ years'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-s002',
    title: 'Night Watchman – Residential Area',
    organisation: 'Private Client (Chalala)',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['security', 'watchman', 'night', 'guard', 'casual', 'residential', 'piece job', 'nightwatch'],
    payMin: 1200,
    payMax: 2500,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 83,
    description: 'Residential client in Chalala looking for a reliable night watchman. Nights only (7pm–6am). Accommodation on-site optional.',
    requirements: ['Mature & trustworthy (25+ years)', 'Good references', 'Must be sober', 'No criminal record'],
    postedAt: '2026-11-04',
    illustrative: true,
  },

  // ── COOKING / CATERING ─────────────────────────────────────
  {
    id: 'opp-co001',
    title: 'Event Cook – Weekend Catering Gigs',
    organisation: 'Mama\'s Kitchen Catering',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['cook', 'cooking', 'catering', 'food', 'chef', 'kitchen', 'piece job', 'casual', 'event', 'nshima', 'braai', 'bbq'],
    payMin: 200,
    payMax: 500,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 93,
    description: 'Cook for weddings, birthday parties, and corporate lunches. Need cooks experienced in Zambian cuisine (nshima, ifisashi, braai). Weekend and weekday jobs available.',
    requirements: ['Proven cooking experience', 'Food hygiene awareness', 'Own apron & hairnet', 'Available on short notice'],
    postedAt: '2026-11-06',
    illustrative: true,
  },
  {
    id: 'opp-co002',
    title: 'School Canteen Cook – Term Contract',
    organisation: 'Lusaka International Community School',
    location: 'Lusaka, Zambia',
    type: 'contract',
    tags: ['contract'],
    keywords: ['cook', 'cooking', 'canteen', 'school', 'food', 'kitchen', 'contract', 'chef', 'meal', 'nutrition'],
    payMin: 2500,
    payMax: 4000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 80,
    description: 'Cook nutritious school lunches for 200+ pupils. Full school term contract. Duties include food prep, cooking, serving and kitchen cleaning.',
    requirements: ['Food handling certificate (or willing to get one)', '2+ years cooking experience', 'Friendly with children'],
    deadline: '2026-11-20',
    postedAt: '2026-10-30',
    illustrative: true,
  },

  // ── PAINTING ─────────────────────────────────────────────
  {
    id: 'opp-p001',
    title: 'House Painter – Interior & Exterior',
    organisation: 'BrightWall Painting Contractors',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['painting', 'painter', 'paint', 'interior', 'exterior', 'walls', 'piece job', 'casual', 'decorating', 'brush', 'roller'],
    payMin: 300,
    payMax: 800,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 92,
    description: 'Experienced painters needed for residential painting jobs across Lusaka. Interior wall painting, exterior weather coat, ceiling work. Paid per room or full house.',
    requirements: ['Painting experience (2+ years)', 'Neat workmanship', 'Own brushes/rollers a plus', 'Client provides paint'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-p002',
    title: 'Road Marking Painter – Casual Labour',
    organisation: 'Zambia Roads Agency',
    location: 'Kabwe, Central Province',
    type: 'gig',
    tags: ['gig'],
    keywords: ['painting', 'road', 'marking', 'casual', 'labourer', 'outdoor', 'piece job'],
    payMin: 180,
    payMax: 250,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 70,
    description: 'Casual labourers needed for road marking project. Apply paint markings, hold signs and direct traffic. No formal qualifications required. Daily paid.',
    requirements: ['Physically fit', 'Comfortable working near traffic', '18+ years'],
    deadline: '2026-11-25',
    postedAt: '2026-10-28',
    illustrative: true,
  },

  // ── DELIVERY / TRANSPORT ────────────────────────────────────
  {
    id: 'opp-d001',
    title: 'Motorbike Delivery Rider – Food & Parcels',
    organisation: 'ZedDelivery',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['delivery', 'rider', 'motorbike', 'courier', 'food delivery', 'parcel', 'gig', 'piece job', 'transport', 'bike', 'keke'],
    payMin: 100,
    payMax: 350,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 94,
    description: 'Join ZedDelivery and earn per delivery. Food, parcels, and pharmacy items. Work your own hours. The more you ride, the more you earn. Weekly payout.',
    requirements: ['Valid driver\'s licence', 'Own motorbike or keke (or lease from us)', 'Smartphone', 'Knowledge of Lusaka roads'],
    postedAt: '2026-11-06',
    illustrative: true,
  },
  {
    id: 'opp-d002',
    title: 'Market Porter – Soweto Market',
    organisation: 'Soweto Market Traders Association',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['porter', 'carrying', 'market', 'labourer', 'piece job', 'casual', 'load', 'soweto', 'manual'],
    payMin: 50,
    payMax: 200,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 82,
    description: 'Market porters needed to carry goods for traders at Soweto Market. Early morning work (4am–12pm). Paid per trip or per day negotiated with trader.',
    requirements: ['Physically strong', 'Honest & reliable', 'Early riser'],
    postedAt: '2026-11-06',
    illustrative: true,
  },

  // ── CHILDCARE / NANNYING ────────────────────────────────────
  {
    id: 'opp-nc001',
    title: 'Nanny / Child Minder – Full-time Live-in',
    organisation: 'Private Client (Woodlands)',
    location: 'Lusaka, Zambia',
    type: 'job',
    tags: ['job'],
    keywords: ['nanny', 'childcare', 'babysitter', 'child minder', 'domestic', 'children', 'baby', 'live-in', 'maid', 'piece job'],
    payMin: 1500,
    payMax: 3500,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 89,
    description: 'Professional couple in Woodlands seeks a kind and experienced nanny for two children (ages 2 and 5). Live-in accommodation provided, meals included.',
    requirements: ['Experience caring for young children', 'Patient & loving', 'Basic first aid helpful', 'References required'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-nc002',
    title: 'After-School Babysitter – 3pm–6pm',
    organisation: 'Private Client (Mass Media)',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['babysitter', 'babysitting', 'childcare', 'child', 'nanny', 'after school', 'casual', 'piece job', 'kids'],
    payMin: 100,
    payMax: 200,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 84,
    description: 'Working parent needs an after-school minder for one child (age 8). Pick up from school, homework help, light cooking. 3 days per week.',
    requirements: ['Love for children', 'Patient & responsible', 'Good references', 'Nearby resident preferred'],
    postedAt: '2026-11-04',
    illustrative: true,
  },

  // ── HAIR & BEAUTY ─────────────────────────────────────────
  {
    id: 'opp-h001',
    title: 'Hair Braider – Salon Chair Rental',
    organisation: 'Glam Zone Hair Studio',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['hair', 'braiding', 'braider', 'salon', 'beauty', 'piece job', 'hairdresser', 'nails', 'wigs', 'weave'],
    payMin: 300,
    payMax: 1200,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 91,
    description: 'Experienced hair braiders wanted for chair rental at our Lusaka salon. Bring your own clients or walk-ins provided. Keep 70% of earnings. Flexible days.',
    requirements: ['Skilled in braiding, weaves, natural styles', 'Own combs/accessories', 'Professional & hygienic'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-h002',
    title: 'Mobile Beautician – Home Visits',
    organisation: 'Glam On The Go',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['beauty', 'beautician', 'makeup', 'nails', 'manicure', 'pedicure', 'waxing', 'mobile', 'home', 'piece job', 'casual'],
    payMin: 150,
    payMax: 600,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 87,
    description: 'Provide beauty services (nails, makeup, waxing) at client homes. We connect you to clients via our app. Set your own availability. Great for self-employed beauticians.',
    requirements: ['Qualified beautician or self-taught with portfolio', 'Own kit', 'Smartphone', 'Presentable'],
    postedAt: '2026-11-06',
    illustrative: true,
  },

  // ── CONSTRUCTION / BUILDING ──────────────────────────────────
  {
    id: 'opp-b001',
    title: 'Bricklayer – Residential Building Site',
    organisation: 'Chanda Construction Ltd',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['bricklayer', 'builder', 'construction', 'bricks', 'building', 'masonry', 'piece job', 'casual', 'labourer', 'fundi'],
    payMin: 250,
    payMax: 600,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 90,
    description: 'Experienced bricklayers needed for a residential building project in Ibex Hill. Piece-work rates available. Steady work for 3–6 months.',
    requirements: ['Proven bricklaying experience', 'Own trowel & tools preferred', 'Reliable attendance'],
    postedAt: '2026-11-04',
    illustrative: true,
  },
  {
    id: 'opp-b002',
    title: 'General Building Labourer',
    organisation: 'Mukuka Construction',
    location: 'Ndola, Copperbelt',
    type: 'gig',
    tags: ['gig'],
    keywords: ['labourer', 'building', 'construction', 'casual', 'piece job', 'carrying', 'mixing', 'cement', 'sand', 'manual'],
    payMin: 120,
    payMax: 200,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 80,
    description: 'General labourers for building site in Ndola. Duties: mixing cement, carrying blocks, digging trenches. No experience needed — we train.',
    requirements: ['Physically strong', 'Reliable attendance', '18+ years'],
    postedAt: '2026-11-03',
    illustrative: true,
  },
  {
    id: 'opp-b003',
    title: 'Plumber – Piece-Work Call-outs',
    organisation: 'FixIt Plumbing Services',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['plumber', 'plumbing', 'pipes', 'taps', 'fundi', 'repair', 'piece job', 'casual', 'fixing', 'water', 'leak'],
    payMin: 300,
    payMax: 1500,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 89,
    description: 'Join our network of on-call plumbers. We send you residential & commercial call-outs. Paid per job. Work as much or as little as you want.',
    requirements: ['Plumbing experience (2+ years)', 'Own basic tools', 'Smartphone for job assignments', 'Reliable transport'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
  {
    id: 'opp-b004',
    title: 'Electrician – Domestic Wiring Gigs',
    organisation: 'PowerLink Electrical',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['electrician', 'electrical', 'wiring', 'fundi', 'repair', 'piece job', 'casual', 'socket', 'power', 'installation'],
    payMin: 400,
    payMax: 2000,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 86,
    description: 'Domestic electrician gigs — socket installations, lighting, DB board work, solar connections. Assigned via our app. Flexible. Paid per job.',
    requirements: ['Electrical trade certificate or equivalent experience', 'Own tools', 'Understanding of ZESCO standards'],
    postedAt: '2026-11-04',
    illustrative: true,
  },

  // ── FARMING / AGRI ──────────────────────────────────────────
  {
    id: 'opp-a001',
    title: 'Farm Labourer – Harvest Season',
    organisation: 'Mukushi Farm Ltd',
    location: 'Mkushi, Central Province',
    type: 'gig',
    tags: ['gig'],
    keywords: ['farm', 'farming', 'harvest', 'labourer', 'agriculture', 'crop', 'picking', 'piece job', 'casual', 'maize', 'vegetables', 'field'],
    payMin: 100,
    payMax: 180,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 86,
    description: 'Harvest season labour needed for maize and vegetable farm. Picking, packing, and loading. Transport provided from Mkushi town. 3-week assignment.',
    requirements: ['Physically fit', 'Comfortable working outdoors', 'Early mornings (5am start)', 'No experience needed'],
    deadline: '2026-11-20',
    postedAt: '2026-11-01',
    illustrative: true,
  },

  // ── TUTORING / TEACHING ─────────────────────────────────────
  {
    id: 'opp-t001',
    title: 'Private Tutor – Grade 7–12 Maths & Science',
    organisation: 'Individual Clients',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['tutor', 'tutoring', 'teaching', 'teacher', 'education', 'maths', 'science', 'english', 'grade', 'lesson', 'piece job', 'freelance', 'school', 'student'],
    payMin: 100,
    payMax: 300,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 88,
    description: 'Provide private tutoring to Grade 7–12 pupils in Lusaka. Subjects needed: Maths, Science, English. 1–2 hour sessions, 3–4 days a week. Home or online.',
    requirements: ['Diploma or degree in education or related field', 'Patient & clear communicator', 'Own transport helpful'],
    postedAt: '2026-11-05',
    illustrative: true,
  },

  // ── FORMAL JOBS ─────────────────────────────────────────────
  {
    id: 'opp-j001',
    title: 'Software Engineer (Full-Stack)',
    organisation: 'Zambia National Commercial Bank',
    location: 'Lusaka, Zambia',
    type: 'job',
    tags: ['job'],
    keywords: ['software', 'engineer', 'developer', 'tech', 'programming', 'code', 'react', 'node', 'full stack', 'ict', 'it', 'digital'],
    payMin: 18000,
    payMax: 28000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 94,
    description: 'Join the digital transformation team to build customer-facing web and mobile banking products.',
    requirements: ['React or Vue', 'Node.js', 'PostgreSQL', '3+ years exp'],
    deadline: '2026-12-15',
    postedAt: '2026-11-01',
    illustrative: true,
  },
  {
    id: 'opp-j002',
    title: 'Product Designer (UI/UX)',
    organisation: 'TopFloor Zambia',
    location: 'Lusaka, Zambia',
    type: 'job',
    tags: ['job'],
    keywords: ['design', 'designer', 'ux', 'ui', 'figma', 'product', 'creative', 'digital', 'tech'],
    payMin: 12000,
    payMax: 18000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 88,
    description: 'Design end-to-end digital experiences for a fast-growing HR platform serving Zambian SMEs.',
    requirements: ['Figma proficiency', '2+ years product design', 'User research'],
    deadline: '2026-12-10',
    postedAt: '2026-11-02',
    illustrative: true,
  },
  {
    id: 'opp-j003',
    title: 'Sales Representative – FMCG',
    organisation: 'National Milling Corporation',
    location: 'Lusaka, Zambia',
    type: 'job',
    tags: ['job'],
    keywords: ['sales', 'selling', 'rep', 'fmcg', 'marketing', 'distribution', 'job', 'business development'],
    payMin: 4500,
    payMax: 8000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 80,
    description: 'Sales rep to grow distribution of flour, mealie meal and stock feeds in Lusaka markets and retail chains. Commission on top of base salary.',
    requirements: ['Diploma in business/marketing', '2+ years sales', 'Own transport', 'Presentable'],
    deadline: '2026-11-30',
    postedAt: '2026-10-25',
    illustrative: true,
  },

  // ── TENDERS / CONTRACTS ─────────────────────────────────────
  {
    id: 'opp-tn001',
    title: 'ICT Support Tender – Government Offices Lusaka',
    organisation: 'Ministry of Finance',
    location: 'Lusaka, Zambia',
    type: 'tender',
    tags: ['tender'],
    keywords: ['ict', 'tender', 'government', 'computers', 'it support', 'procurement', 'tech', 'ministry', 'company'],
    payMin: 120000,
    payMax: 350000,
    payPeriod: 'contract_total',
    currency: 'ZMW',
    matchScore: 81,
    description: 'Supply, install and maintain ICT equipment across five government offices in Lusaka CBD.',
    requirements: ['PACRA registered', 'Proof of similar contract', 'Valid TPIN'],
    deadline: '2026-11-30',
    postedAt: '2026-10-20',
    illustrative: true,
  },
  {
    id: 'opp-tn002',
    title: 'Construction Supervision Contract – Road Works',
    organisation: 'Road Development Agency',
    location: 'Kabwe, Central Province',
    type: 'contract',
    tags: ['contract'],
    keywords: ['construction', 'contract', 'road', 'supervision', 'engineer', 'civil', 'government', 'infrastructure'],
    payMin: 80000,
    payMax: 200000,
    payPeriod: 'contract_total',
    currency: 'ZMW',
    matchScore: 72,
    description: 'Six-month contract to supervise feeder road rehabilitation in Central Province.',
    requirements: ['Registered engineer EIZ', 'Civil/structural background', 'Own transport'],
    deadline: '2026-12-01',
    postedAt: '2026-10-15',
    illustrative: true,
  },

  // ── INTERNSHIPS ─────────────────────────────────────────────
  {
    id: 'opp-i001',
    title: 'Data Analyst Internship',
    organisation: 'MTN Zambia',
    location: 'Lusaka, Zambia',
    type: 'internship',
    tags: ['internship'],
    keywords: ['internship', 'graduate', 'data', 'analyst', 'mtn', 'analytics', 'sql', 'excel', 'student', 'fresh graduate'],
    payMin: 4500,
    payMax: 6000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 76,
    description: 'Three-month structured internship in the BI & Analytics team, working with SQL and Power BI.',
    requirements: ['Final-year or recent graduate', 'SQL basics', 'Excel/Power BI'],
    deadline: '2026-11-25',
    postedAt: '2026-10-28',
    illustrative: true,
  },
  {
    id: 'opp-i002',
    title: 'Marketing Internship – Social Media',
    organisation: 'Airtel Zambia',
    location: 'Lusaka, Zambia',
    type: 'internship',
    tags: ['internship'],
    keywords: ['internship', 'marketing', 'social media', 'graduate', 'digital', 'student', 'communications', 'fresh'],
    payMin: 3000,
    payMax: 5000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 74,
    description: 'Help run social media channels, create content calendars, and support campaign execution. Great first step in digital marketing.',
    requirements: ['Studying or graduated in marketing/communications', 'Creative & social media savvy', 'Canva or design tools helpful'],
    deadline: '2026-11-30',
    postedAt: '2026-10-30',
    illustrative: true,
  },

  // ── OTHER GIGS ──────────────────────────────────────────────
  {
    id: 'opp-og001',
    title: 'Mobile Money Agent – Weekend Gigs',
    organisation: 'Airtel Money Zambia',
    location: 'Copperbelt, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['mobile money', 'airtel', 'mtn', 'agent', 'gig', 'weekend', 'casual', 'finance', 'piece job'],
    payMin: 2000,
    payMax: 5000,
    payPeriod: 'per_month',
    currency: 'ZMW',
    matchScore: 68,
    description: 'Register new subscribers and conduct float management at designated sites across Copperbelt.',
    requirements: ['Smart phone', '18+ years', 'Presentable appearance'],
    postedAt: '2026-11-03',
    illustrative: true,
  },
  {
    id: 'opp-og002',
    title: 'Freelance Content Writer – Financial Topics',
    organisation: 'BancABC Zambia',
    location: 'Remote (Zambia)',
    type: 'gig',
    tags: ['gig'],
    keywords: ['writing', 'writer', 'content', 'freelance', 'copywriting', 'articles', 'remote', 'gig', 'finance'],
    payMin: 500,
    payMax: 2000,
    payPeriod: 'per_job',
    currency: 'ZMW',
    matchScore: 61,
    description: 'Per-article gig creating financial education content in English and Bemba for social media.',
    requirements: ['Excellent English', 'Finance background preferred', 'Portfolio required'],
    postedAt: '2026-11-04',
    illustrative: true,
  },
  {
    id: 'opp-og003',
    title: 'Waitstaff & Barista – Restaurant Cover',
    organisation: 'Latitude 15° Hotel',
    location: 'Lusaka, Zambia',
    type: 'gig',
    tags: ['gig'],
    keywords: ['waiter', 'waitress', 'waitstaff', 'barista', 'restaurant', 'hotel', 'serving', 'hospitality', 'piece job', 'casual', 'events', 'food'],
    payMin: 180,
    payMax: 350,
    payPeriod: 'per_day',
    currency: 'ZMW',
    matchScore: 85,
    description: 'Waitstaff and baristas needed for hotel restaurant and event cover. Shifts available most weekends. Smart uniform provided. Tips on top.',
    requirements: ['Previous waitstaff or hospitality experience', 'Professional & friendly', 'Smart appearance', 'Available weekends'],
    postedAt: '2026-11-05',
    illustrative: true,
  },
];

// ── Keyword synonym map for smarter matching ─────────────────────
// Maps many natural-language search terms → canonical tags
const SYNONYM_MAP: Record<string, string[]> = {
  // Cleaning
  cleaning:    ['cleaning', 'clean', 'cleaner', 'wash', 'mop', 'sweep', 'sanitize', 'janitor', 'janitorial'],
  maid:        ['maid', 'cleaning', 'domestic', 'housekeeping', 'cleaner'],
  housekeeping:['housekeeping', 'cleaning', 'domestic', 'maid'],
  'car wash':  ['car wash', 'car', 'wash', 'vehicle', 'detailing'],

  // Laundry
  laundry:     ['laundry', 'washing', 'ironing', 'clothes', 'pressing', 'laundress'],
  ironing:     ['ironing', 'pressing', 'laundry', 'clothes'],
  washing:     ['washing', 'laundry', 'cleaning', 'clothes'],

  // Gardening
  gardening:   ['garden', 'gardening', 'grass', 'lawn', 'trimming', 'landscaping', 'outdoor', 'mowing'],
  garden:      ['garden', 'gardening', 'grass', 'lawn', 'trimming', 'mowing', 'outdoor'],
  landscaping: ['landscaping', 'garden', 'grounds', 'outdoor'],

  // Cooking / Catering
  cooking:     ['cook', 'cooking', 'chef', 'catering', 'food', 'kitchen', 'nshima', 'meal'],
  catering:    ['catering', 'cook', 'cooking', 'chef', 'food', 'events', 'kitchen'],
  chef:        ['chef', 'cook', 'cooking', 'catering', 'kitchen'],

  // Security
  security:    ['security', 'guard', 'watchman', 'patrol', 'nightwatch'],
  guard:       ['guard', 'security', 'watchman', 'patrol'],
  watchman:    ['watchman', 'security', 'guard', 'night'],

  // Construction
  painting:    ['painting', 'painter', 'paint', 'walls', 'decorating', 'brush', 'roller'],
  plumbing:    ['plumber', 'plumbing', 'pipes', 'taps', 'repair', 'water', 'leak', 'fundi'],
  electrical:  ['electrician', 'electrical', 'wiring', 'socket', 'power', 'installation'],
  building:    ['bricklayer', 'builder', 'construction', 'bricks', 'building', 'masonry', 'fundi'],
  labourer:    ['labourer', 'casual', 'manual', 'carrying', 'mixing', 'digging', 'construction'],

  // Delivery
  delivery:    ['delivery', 'rider', 'courier', 'parcel', 'motorbike', 'transport', 'bike'],
  driver:      ['driver', 'driving', 'transport', 'vehicle', 'delivery', 'uber'],

  // Childcare
  nanny:       ['nanny', 'childcare', 'babysitter', 'child', 'children', 'minder', 'baby'],
  babysitter:  ['babysitter', 'babysitting', 'nanny', 'childcare', 'child', 'children'],

  // Hair & Beauty
  hair:        ['hair', 'braiding', 'braider', 'salon', 'weave', 'wigs', 'hairdresser'],
  beauty:      ['beauty', 'beautician', 'makeup', 'nails', 'manicure', 'pedicure', 'waxing'],

  // Farming
  farming:     ['farm', 'farming', 'harvest', 'agriculture', 'crop', 'maize', 'vegetables', 'field'],
  harvest:     ['harvest', 'farm', 'farming', 'crop', 'picking', 'field'],

  // Education
  tutoring:    ['tutor', 'tutoring', 'teaching', 'teacher', 'lesson', 'maths', 'science', 'english'],
  teaching:    ['teaching', 'teacher', 'tutor', 'lesson', 'school', 'education'],

  // Hospitality
  waiter:      ['waiter', 'waitress', 'waitstaff', 'serving', 'hospitality', 'restaurant', 'hotel'],
  hospitality: ['hospitality', 'hotel', 'waiter', 'waitress', 'bartender', 'barista', 'restaurant'],
};

// ── Type inference keywords ──────────────────────────────────────
const TYPE_KEYWORDS: Record<string, OpportunityType> = {
  job: 'job', jobs: 'job', employed: 'job', employment: 'job', 'full time': 'job', 'full-time': 'job', permanent: 'job',
  gig: 'gig', gigs: 'gig', freelance: 'gig', 'piece work': 'gig', 'piece job': 'gig', 'piece jobs': 'gig', casual: 'gig',
  tender: 'tender', tenders: 'tender', procurement: 'tender', bid: 'tender', rfq: 'tender',
  contract: 'contract', contracts: 'contract', 'fixed term': 'contract',
  internship: 'internship', internships: 'internship', intern: 'internship', graduate: 'internship', attachment: 'internship',
};

// ── Location inference ───────────────────────────────────────────
const LOCATION_MAP: Record<string, string> = {
  lusaka: 'Lusaka', copperbelt: 'Copperbelt', ndola: 'Copperbelt', kitwe: 'Copperbelt',
  kabwe: 'Kabwe', livingstone: 'Livingstone', mkushi: 'Mkushi', remote: 'Remote', online: 'Remote',
};

// ── Search filters interface ─────────────────────────────────────
export interface SearchFilters {
  query: string;
  type?: OpportunityType;
  location?: string;
  minPay?: number;
  maxPay?: number;
}

// ── Main search function ─────────────────────────────────────────
export function searchOpportunities(filters: SearchFilters): Opportunity[] {
  const rawQ = filters.query.toLowerCase().trim();
  const q = rawQ;

  // Build an expanded set of search terms using the synonym map
  const expandedTerms = new Set<string>(q.split(/\s+/).filter(Boolean));

  // Add synonyms for any matched phrase
  for (const [phrase, synonyms] of Object.entries(SYNONYM_MAP)) {
    if (q.includes(phrase)) {
      synonyms.forEach((s) => expandedTerms.add(s));
    }
  }
  // Also add synonyms for individual words
  for (const word of Array.from(expandedTerms)) {
    if (SYNONYM_MAP[word]) {
      SYNONYM_MAP[word].forEach((s) => expandedTerms.add(s));
    }
  }

  // Infer opportunity type
  let inferredType: OpportunityType | undefined = filters.type;
  if (!inferredType) {
    for (const [kw, t] of Object.entries(TYPE_KEYWORDS)) {
      if (q.includes(kw)) { inferredType = t; break; }
    }
  }

  // Infer location
  let inferredLocation: string | undefined = filters.location;
  if (!inferredLocation) {
    for (const [kw, loc] of Object.entries(LOCATION_MAP)) {
      if (q.includes(kw)) { inferredLocation = loc; break; }
    }
  }

  // ── Score each opportunity ───────────────────────────────────
  const scored = ILLUSTRATIVE_OPPORTUNITIES
    .map((opp) => {
      // Type filter — hard exclude
      if (inferredType && opp.type !== inferredType) return { opp, score: -1 };

      // Location filter — hard exclude
      if (inferredLocation && !opp.location.toLowerCase().includes(inferredLocation.toLowerCase()))
        return { opp, score: -1 };

      // Pay filters
      if (filters.minPay && opp.payMax < filters.minPay) return { opp, score: -1 };
      if (filters.maxPay && opp.payMin > filters.maxPay) return { opp, score: -1 };

      // Build haystack from keywords + title + description + org
      const haystack = [
        ...opp.keywords,
        opp.title,
        opp.description,
        opp.organisation,
      ].join(' ').toLowerCase();

      // Score: count how many expanded terms appear in haystack
      let termHits = 0;
      for (const term of expandedTerms) {
        if (term.length > 2 && haystack.includes(term)) termHits++;
      }

      if (termHits === 0 && q.length > 0) return { opp, score: -1 };

      // Combine term hits with the opportunity's own matchScore
      const relevance = termHits * 10 + opp.matchScore;
      return { opp, score: relevance };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  // If nothing matched, fall back to all opportunities sorted by matchScore
  if (scored.length === 0) {
    return [...ILLUSTRATIVE_OPPORTUNITIES].sort((a, b) => b.matchScore - a.matchScore);
  }

  return scored.map(({ opp }) => opp);
}

// ── Example prompt chips ─────────────────────────────────────────
export const EXAMPLE_PROMPTS = [
  { label: 'Cleaning piece jobs near me',   prompt: 'cleaning piece jobs near me' },
  { label: 'Laundry & ironing gigs',        prompt: 'laundry ironing gig work' },
  { label: 'Cooking & catering gigs',       prompt: 'cooking catering piece jobs Lusaka' },
  { label: 'Government tenders open now',   prompt: 'government tenders open now' },
];

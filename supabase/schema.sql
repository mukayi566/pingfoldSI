-- ============================================================
-- PingFold Opportunity Platform – Supabase Database Schema
-- Tables: profiles, opportunities, applications,
--         micro_courses, service_posts, tag_along_pairs, reviews
-- Youth features: proximity matching, star ratings, micro-courses,
--                 tag along pairing, DistroKid-style service posts
-- ============================================================

-- Enable UUID extension and pgvector for semantic search embeddings
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";

-- ── 1. PROFILES TABLE ─────────────────────────────────────────
-- Role can be: job_seeker, employer, or both
CREATE TYPE user_role AS ENUM ('job_seeker', 'employer', 'both');

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'job_seeker',
    full_name TEXT NOT NULL,
    company_name TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    tpin TEXT,                -- ZRA Tax Payer Identification Number (required for employers)
    -- ── Location (proximity matching) ─────────────────────────
    location TEXT DEFAULT 'Lusaka, Zambia',   -- display label
    location_ward TEXT,                        -- e.g. "Kabulonga"
    location_city TEXT DEFAULT 'Lusaka',       -- e.g. "Lusaka"
    location_district TEXT,                    -- e.g. "Lusaka District"
    location_province TEXT DEFAULT 'Lusaka Province',
    -- ── Star rating & badge ───────────────────────────────────
    stars NUMERIC(5,1) DEFAULT 0,              -- cumulative star score
    badge TEXT DEFAULT 'new_worker',           -- new_worker|rising_star|trusted_pro|expert|elite
    review_count INT DEFAULT 0,
    -- ── Certificates & courses ────────────────────────────────
    certificate_status TEXT DEFAULT 'none',    -- none|in_progress|certified
    courses_completed TEXT[] DEFAULT '{}',     -- array of completed course IDs
    -- ── Tag Along ─────────────────────────────────────────────
    tag_along_open BOOLEAN DEFAULT FALSE,      -- willing to mentor uncertified youth
    tag_along_capacity INT DEFAULT 1,          -- max tag alongs at once
    -- ── General ───────────────────────────────────────────────
    skills TEXT[] DEFAULT '{}',
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast user lookup
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- ── 2. OPPORTUNITIES TABLE ───────────────────────────────────
-- Types: job, gig (piece jobs), tender, contract, internship
CREATE TYPE opportunity_type AS ENUM ('job', 'gig', 'tender', 'contract', 'internship');
CREATE TYPE pay_period AS ENUM ('per_job', 'per_day', 'per_month', 'contract_total');

CREATE TABLE IF NOT EXISTS opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    organisation TEXT NOT NULL,
    location TEXT NOT NULL DEFAULT 'Lusaka, Zambia',
    type opportunity_type NOT NULL DEFAULT 'gig',
    tags TEXT[] NOT NULL DEFAULT '{}',
    category TEXT, -- e.g. cleaning, laundry, catering, security, tech, construction
    pay_min NUMERIC(12, 2) NOT NULL DEFAULT 0,
    pay_max NUMERIC(12, 2) NOT NULL DEFAULT 0,
    pay_period pay_period NOT NULL DEFAULT 'per_job',
    currency TEXT NOT NULL DEFAULT 'ZMW',
    description TEXT NOT NULL,
    requirements TEXT[] DEFAULT '{}',
    deadline DATE,
    match_score INT DEFAULT 85,
    illustrative BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE until verified live vacancies connected
    embedding vector(1536), -- OpenAI / Gemini text embeddings (optional)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for filtering and text search
CREATE INDEX IF NOT EXISTS idx_opportunities_type ON opportunities(type);
CREATE INDEX IF NOT EXISTS idx_opportunities_category ON opportunities(category);
CREATE INDEX IF NOT EXISTS idx_opportunities_location ON opportunities(location);
CREATE INDEX IF NOT EXISTS idx_opportunities_pay ON opportunities(pay_min, pay_max);
CREATE INDEX IF NOT EXISTS idx_opportunities_fts ON opportunities USING gin(to_tsvector('english', title || ' ' || description || ' ' || organisation));

-- ── 3. APPLICATIONS TABLE ────────────────────────────────────
CREATE TYPE application_status AS ENUM ('applied', 'saved', 'proposal_prepared', 'under_review', 'accepted', 'rejected');

CREATE TABLE IF NOT EXISTS applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    status application_status NOT NULL DEFAULT 'applied',
    cover_note TEXT,
    proposal_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(opportunity_id, profile_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_opportunity_id ON applications(opportunity_id);
CREATE INDEX IF NOT EXISTS idx_applications_profile_id ON applications(profile_id);

-- ── ROW LEVEL SECURITY (RLS) ──────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- Opportunities are publicly readable
CREATE POLICY "Opportunities are readable by everyone"
    ON opportunities FOR SELECT USING (true);

-- Authenticated employers can insert opportunities
CREATE POLICY "Employers can insert opportunities"
    ON opportunities FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Profiles are readable by authenticated users; individuals can update their own
CREATE POLICY "Public profile view"
    ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE USING (auth.uid() = user_id);

-- Applications are visible to applicant and opportunity employer
CREATE POLICY "Applicants see own applications"
    ON applications FOR SELECT USING (
        auth.uid() IN (
            SELECT user_id FROM profiles WHERE id = applications.profile_id
        )
    );

-- ── 4. MICRO-COURSES TABLE ────────────────────────────────────
-- Free short courses for youth without certificates
CREATE TABLE IF NOT EXISTS micro_courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_key TEXT UNIQUE NOT NULL,          -- e.g. 'cleaning-basics'
    title TEXT NOT NULL,                      -- e.g. 'Domestic Cleaning Basics'
    category TEXT NOT NULL,                   -- links to service category
    emoji TEXT NOT NULL DEFAULT '📚',
    description TEXT NOT NULL,
    duration_minutes INT NOT NULL DEFAULT 30,
    stars_on_complete NUMERIC(3,1) DEFAULT 0.5,
    badge_label TEXT NOT NULL,               -- shown on profile after completion
    lesson_count INT NOT NULL DEFAULT 3,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Track which profiles have completed which courses
CREATE TABLE IF NOT EXISTS course_completions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES micro_courses(id) ON DELETE CASCADE,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    stars_awarded NUMERIC(3,1) DEFAULT 0.5,
    UNIQUE(profile_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_completions_profile ON course_completions(profile_id);

-- ── 5. SERVICE POSTS TABLE (DistroKid model) ─────────────────
-- Youth self-post their own services — they ARE the product
CREATE TABLE IF NOT EXISTS service_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    worker_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,                       -- e.g. "Hair Braiding – Kabulonga"
    category TEXT NOT NULL,                    -- cleaning, hair, laundry, fundi, etc.
    description TEXT NOT NULL,
    -- Pricing
    price_min NUMERIC(10,2) NOT NULL DEFAULT 0,
    price_max NUMERIC(10,2) NOT NULL DEFAULT 0,
    price_per TEXT NOT NULL DEFAULT 'per_session', -- per_session|per_hour|per_day|per_kg|negotiable
    currency TEXT NOT NULL DEFAULT 'ZMW',
    -- Location (for proximity matching)
    location_display TEXT NOT NULL,
    location_ward TEXT,
    location_city TEXT NOT NULL DEFAULT 'Lusaka',
    location_district TEXT,
    location_province TEXT NOT NULL DEFAULT 'Lusaka Province',
    -- Availability
    available_days TEXT[] DEFAULT '{}',        -- ["Mon","Tue","Sat"]
    -- Status & verification
    tags TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    illustrative BOOLEAN DEFAULT TRUE,         -- TRUE until real users post
    -- Proximity ring for alert expansion
    proximity_ring TEXT DEFAULT 'city',        -- ward|city|province|national
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_service_posts_worker ON service_posts(worker_id);
CREATE INDEX IF NOT EXISTS idx_service_posts_category ON service_posts(category);
CREATE INDEX IF NOT EXISTS idx_service_posts_city ON service_posts(location_city);
CREATE INDEX IF NOT EXISTS idx_service_posts_province ON service_posts(location_province);

ALTER TABLE service_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service posts publicly readable" ON service_posts FOR SELECT USING (true);
CREATE POLICY "Workers can manage own posts" ON service_posts FOR ALL USING (
    auth.uid() IN (SELECT user_id FROM profiles WHERE id = service_posts.worker_id)
);

-- ── 6. TAG ALONG PAIRS TABLE ─────────────────────────────────
-- Certified worker + uncertified youth pairing
CREATE TABLE IF NOT EXISTS tag_along_pairs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mentor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,  -- certified/experienced
    mentee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,  -- uncertified youth
    category TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'requested',  -- requested|active|completed
    mentor_approved BOOLEAN DEFAULT FALSE,
    stars_to_mentee NUMERIC(3,1) DEFAULT 0,    -- stars awarded to mentee on completion
    stars_to_mentor NUMERIC(3,1) DEFAULT 0,    -- stars awarded to mentor for mentoring
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(mentor_id, mentee_id, category)
);

CREATE INDEX IF NOT EXISTS idx_tag_along_mentor ON tag_along_pairs(mentor_id);
CREATE INDEX IF NOT EXISTS idx_tag_along_mentee ON tag_along_pairs(mentee_id);

ALTER TABLE tag_along_pairs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Tag along pairs visible to participants" ON tag_along_pairs FOR SELECT USING (
    auth.uid() IN (
        SELECT user_id FROM profiles WHERE id = mentor_id OR id = mentee_id
    )
);

-- ── 7. REVIEWS TABLE ─────────────────────────────────────────
-- Reviews after a job/service is completed
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    service_post_id UUID REFERENCES service_posts(id) ON DELETE SET NULL,
    opportunity_id UUID REFERENCES opportunities(id) ON DELETE SET NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    stars_awarded NUMERIC(3,1) DEFAULT 1,  -- stars added to reviewee's profile
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reviews_reviewee ON reviews(reviewee_id);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews publicly readable" ON reviews FOR SELECT USING (true);
CREATE POLICY "Authenticated users can leave reviews" ON reviews FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

-- ── 8. PROXIMITY ALERT LOG ────────────────────────────────────
-- Tracks which ring a notification has reached for a posting
CREATE TABLE IF NOT EXISTS proximity_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    posting_id UUID NOT NULL,                  -- opportunity or service_post ID
    posting_type TEXT NOT NULL,                -- 'opportunity' | 'service_post'
    current_ring TEXT NOT NULL DEFAULT 'ward', -- ward|city|province|national
    ward TEXT,
    city TEXT NOT NULL,
    province TEXT NOT NULL,
    next_expand_at TIMESTAMPTZ,                -- when to expand to next ring
    total_notified INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);


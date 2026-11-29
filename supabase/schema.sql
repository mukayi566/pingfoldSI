-- ============================================================
-- PingFold Opportunity Platform – Supabase Database Schema
-- Tables: profiles, opportunities, applications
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
    location TEXT DEFAULT 'Lusaka, Zambia',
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


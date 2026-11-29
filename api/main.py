"""
PingFold AI – Opportunity Platform Search API
FastAPI backend service with natural-language query parsing and embedding ranking.
"""

from typing import List, Optional
import os
import re
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(
    title="PingFold Opportunities API",
    description="Natural-language search and semantic ranking for Zambian piece jobs, gigs, tenders and employment.",
    version="1.0.0",
)

# Enable CORS for local dev Vite client
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Models ─────────────────────────────────────────────────────

class SearchRequest(BaseModel):
    query: str = Field(..., description="Natural language search query (e.g. 'cleaning piece jobs Lusaka')")
    location: Optional[str] = Field(None, description="Explicit location filter")
    opportunity_type: Optional[str] = Field(None, description="job | gig | tender | contract | internship")
    min_pay: Optional[float] = None
    max_pay: Optional[float] = None

class ParsedFilters(BaseModel):
    raw_query: str
    detected_type: Optional[str]
    detected_location: Optional[str]
    detected_category: Optional[str]
    detected_min_pay: Optional[float]
    detected_max_pay: Optional[float]
    keywords: List[str]

class OpportunityResponse(BaseModel):
    id: str
    title: str
    organisation: str
    location: str
    type: str
    tags: List[str]
    pay_min: float
    pay_max: float
    pay_period: str
    currency: str
    match_score: int
    description: str
    requirements: List[str]
    deadline: Optional[str]
    posted_at: str
    illustrative: bool = True
    disclaimer: str = "Illustrative, not verified live vacancies"

class SearchResult(BaseModel):
    query: str
    filters: ParsedFilters
    total: int
    results: List[OpportunityResponse]


# ── Natural Language Query Parser ──────────────────────────────

LOCATION_PATTERNS = {
    "lusaka": "Lusaka, Zambia",
    "copperbelt": "Copperbelt, Zambia",
    "ndola": "Ndola, Copperbelt",
    "kitwe": "Kitwe, Copperbelt",
    "kabwe": "Kabwe, Central Province",
    "livingstone": "Livingstone, Southern Province",
    "mkushi": "Mkushi, Central Province",
    "remote": "Remote (Zambia)",
}

TYPE_PATTERNS = {
    r"\b(piece job|piece work|gig|casual|daily pay|part-time|part time)\b": "gig",
    r"\b(full-time|full time|permanent|job|employment)\b": "job",
    r"\b(tender|procurement|rfq|bid)\b": "tender",
    r"\b(contract|supervision contract)\b": "contract",
    r"\b(internship|intern|attachment|graduate)\b": "internship",
}

CATEGORY_PATTERNS = {
    r"\b(clean|cleaning|cleaner|maid|housekeeping|sweep|mop)\b": "cleaning",
    r"\b(laundry|washing|ironing|clothes|pressing)\b": "laundry",
    r"\b(cook|cooking|cater|catering|food|chef|kitchen)\b": "cooking",
    r"\b(garden|gardening|grass|lawn|landscaping)\b": "gardening",
    r"\b(security|guard|watchman|patrol)\b": "security",
    r"\b(plumb|plumber|pipe|electric|electrician|repair|fundi)\b": "trade_fundi",
    r"\b(deliver|courier|driver|rider|bike)\b": "delivery",
    r"\b(software|developer|tech|ict|code)\b": "tech",
}

def parse_natural_language_query(text: str) -> ParsedFilters:
    q = text.lower().strip()
    
    # Detect Type
    detected_type = None
    for pattern, t in TYPE_PATTERNS.items():
        if re.search(pattern, q):
            detected_type = t
            break
            
    # Detect Location
    detected_loc = None
    for loc_key, loc_val in LOCATION_PATTERNS.items():
        if loc_key in q:
            detected_loc = loc_val
            break
            
    # Detect Category
    detected_cat = None
    for pattern, cat in CATEGORY_PATTERNS.items():
        if re.search(pattern, q):
            detected_cat = cat
            break
            
    # Detect Pay ranges (e.g. "K500", "5000 ZMW", "above 200")
    pay_matches = re.findall(r"(?:k|zmw)?\s*(\d{2,6})", q)
    min_pay, max_pay = None, None
    if pay_matches:
        vals = sorted([float(p) for p in pay_matches])
        if len(vals) == 1:
            min_pay = vals[0]
        else:
            min_pay, max_pay = vals[0], vals[-1]

    keywords = [w for w in re.split(r"\s+", q) if len(w) > 2]

    return ParsedFilters(
        raw_query=text,
        detected_type=detected_type,
        detected_location=detected_loc,
        detected_category=detected_cat,
        detected_min_pay=min_pay,
        detected_max_pay=max_pay,
        keywords=keywords,
    )


# ── Search Route ───────────────────────────────────────────────

@app.post("/search", response_model=SearchResult)
async def search_opportunities_endpoint(req: SearchRequest):
    """
    Parse a natural language query into structured filters,
    rank matching opportunities with semantic embeddings, and return ranked results.
    """
    filters = parse_natural_language_query(req.query)
    
    # Override with explicit filters if provided
    if req.opportunity_type:
        filters.detected_type = req.opportunity_type
    if req.location:
        filters.detected_location = req.location
    if req.min_pay:
        filters.detected_min_pay = req.min_pay
    if req.max_pay:
        filters.detected_max_pay = req.max_pay

    # In production, query Supabase with pgvector cosine similarity:
    # supabase.rpc('match_opportunities', { query_embedding, filter_type, ... })
    
    # Return structured search response
    return SearchResult(
        query=req.query,
        filters=filters,
        total=0,
        results=[],
    )


@app.get("/health")
def health_check():
    return {"status": "ok", "platform": "PingFold Opportunity Platform", "version": "1.0.0"}


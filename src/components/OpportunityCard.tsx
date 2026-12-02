// ============================================================
// OpportunityCard – Result card for the opportunity platform
// ============================================================
import React, { useState } from 'react';
import { MapPin, Tag, ChevronDown, ChevronUp, Bookmark, ArrowRight, FileText } from 'lucide-react';
import { LinkifiedText } from './LinkifiedText';
import type { Opportunity, OpportunityType } from '../data/opportunitiesData';

// ── Format Pay with Period ─────────────────────────────────────
export function formatPayRate(min: number, max: number, period?: Opportunity['payPeriod']) {
  const range = `K${min.toLocaleString()} – K${max.toLocaleString()}`;
  switch (period) {
    case 'per_day':
      return `${range} / day`;
    case 'per_job':
      return `${range} / job`;
    case 'per_month':
      return `${range} / mo`;
    case 'contract_total':
      return `${range} contract`;
    default:
      return `${range} ZMW`;
  }
}
const TYPE_COLORS: Record<OpportunityType, { bg: string; text: string; label: string }> = {
  job:        { bg: '#EFF4FF', text: '#1769FF', label: 'Full-time' },
  gig:        { bg: '#FFF3E0', text: '#E65100', label: 'Gig' },
  tender:     { bg: '#E8F5E9', text: '#2E7D32', label: 'Tender' },
  contract:   { bg: '#F3E5F5', text: '#6A1B9A', label: 'Contract' },
  internship: { bg: '#E0F7FA', text: '#00695C', label: 'Internship' },
};

function TypeTag({ type }: { type: OpportunityType }) {
  const config = TYPE_COLORS[type] || { bg: '#F2F5F9', text: '#667085', label: type };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 3,
        padding: '2px 8px',
        borderRadius: 20,
        fontSize: '0.6875rem',
        fontWeight: 600,
        background: config.bg,
        color: config.text,
        letterSpacing: '0.02em',
      }}
    >
      <Tag style={{ width: 10, height: 10 }} />
      {config.label}
    </span>
  );
}

function MatchBadge({ score }: { score: number }) {
  const color = score >= 85 ? '#12B76A' : score >= 70 ? '#F79009' : '#667085';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        padding: '3px 10px',
        borderRadius: 20,
        fontSize: '0.75rem',
        fontWeight: 700,
        background: color + '18',
        color,
        border: `1px solid ${color}40`,
        flexShrink: 0,
      }}
    >
      {score}% match
    </span>
  );
}

// ── Detail Sheet ─────────────────────────────────────────────
function DetailSheet({
  opportunity,
  onClose,
}: {
  opportunity: Opportunity;
  onClose: () => void;
}) {
  const [action, setAction] = useState<string | null>(null);

  return (
    <div className="opp-detail-overlay" onClick={onClose}>
      <div className="opp-detail-sheet" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="opp-detail-header">
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.3 }}>
              {opportunity.title}
            </h2>
            <div className="opp-detail-meta">
              <span>{opportunity.organisation}</span>
              <span>·</span>
              <MapPin style={{ width: 12, height: 12 }} />
              <span>{opportunity.location}</span>
            </div>
          </div>
          <button className="opp-detail-close" onClick={onClose} aria-label="Close">×</button>
        </div>

        {/* Badges row */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
          <TypeTag type={opportunity.type} />
          <MatchBadge score={opportunity.matchScore} />
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#1769FF',
              background: '#EFF4FF',
              borderRadius: 20,
              padding: '2px 10px',
            }}
          >
            {formatPayRate(opportunity.payMin, opportunity.payMax, opportunity.payPeriod)}
          </span>
        </div>

        {/* Illustrative notice */}
        <div className="opp-illustrative-notice">
          ⚠️ Illustrative, not verified live vacancy
        </div>

        {/* Body */}
        <p style={{ fontSize: '0.9rem', lineHeight: 1.65, color: '#374151', marginBottom: 16 }}>
          <LinkifiedText text={opportunity.description} />
        </p>

        {opportunity.requirements.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontWeight: 600, fontSize: '0.8125rem', marginBottom: 8, color: '#101828' }}>
              Requirements
            </div>
            <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {opportunity.requirements.map((req, i) => (
                <li key={i} style={{ fontSize: '0.875rem', color: '#374151' }}>{req}</li>
              ))}
            </ul>
          </div>
        )}

        {opportunity.deadline && (
          <div style={{ fontSize: '0.8125rem', color: '#667085', marginBottom: 20 }}>
            Deadline: <strong>{opportunity.deadline}</strong>
          </div>
        )}

        {/* Action buttons */}
        {action ? (
          <div className="opp-action-confirm">
            <span style={{ fontSize: '0.9rem', color: '#12B76A', fontWeight: 600 }}>
              ✅ {action} — noted! (Demo only, no real submission)
            </span>
            <button className="btn btn-ghost btn-sm" onClick={() => setAction(null)}>Reset</button>
          </div>
        ) : (
          <div className="opp-detail-actions">
            <button
              className="btn btn-primary"
              onClick={() => setAction('Application queued')}
            >
              <ArrowRight style={{ width: 15, height: 15 }} />
              Apply
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => setAction('Saved to your list')}
            >
              <Bookmark style={{ width: 15, height: 15 }} />
              Save
            </button>
            <button
              className="btn btn-ghost"
              onClick={() => setAction('Proposal template opened')}
            >
              <FileText style={{ width: 15, height: 15 }} />
              Prepare proposal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Card ─────────────────────────────────────────────────
export function OpportunityCard({
  opportunity,
  style,
}: {
  opportunity: Opportunity;
  style?: React.CSSProperties;
}) {
  const [expanded, setExpanded] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <div className="opp-card" style={style}>
        {/* Top row */}
        <div className="opp-card-top">
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="opp-card-title">{opportunity.title}</div>
            <div className="opp-card-org">
              {opportunity.organisation}
              <span className="opp-card-sep">·</span>
              <MapPin style={{ width: 11, height: 11, flexShrink: 0 }} />
              {opportunity.location}
            </div>
          </div>
          <MatchBadge score={opportunity.matchScore} />
        </div>

        {/* Pay + tags row */}
        <div className="opp-card-tags-row">
          <span className="opp-card-pay">
            {formatPayRate(opportunity.payMin, opportunity.payMax, opportunity.payPeriod)}
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {opportunity.tags.map((tag) => (
              <TypeTag key={tag} type={tag} />
            ))}
          </div>
        </div>

        {/* Footer actions */}
        <div className="opp-card-footer">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setSheetOpen(true)}
            id={`opp-view-${opportunity.id}`}
          >
            View details
            <ArrowRight style={{ width: 13, height: 13 }} />
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setExpanded((p) => !p)}
            aria-expanded={expanded}
          >
            {expanded ? (
              <>Less <ChevronUp style={{ width: 13, height: 13 }} /></>
            ) : (
              <>More <ChevronDown style={{ width: 13, height: 13 }} /></>
            )}
          </button>
          <span className="opp-illustrative-pill">Illustrative</span>
        </div>

        {/* Expanded snippet */}
        {expanded && (
          <div className="opp-card-desc">
            {opportunity.description}
            {opportunity.deadline && (
              <div style={{ marginTop: 6, fontSize: '0.75rem', color: '#667085' }}>
                Deadline: {opportunity.deadline}
              </div>
            )}
          </div>
        )}
      </div>

      {sheetOpen && (
        <DetailSheet opportunity={opportunity} onClose={() => setSheetOpen(false)} />
      )}
    </>
  );
}


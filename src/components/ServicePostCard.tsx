// ============================================================
// ServicePostCard – Youth self-posted service listing card
// DistroKid model: youth ARE the product, not the applicant
// Shows stars, badge, certificate status, tag along, courses
// ============================================================
import React, { useState } from 'react';
import { Star, MapPin, Clock, Users, ChevronDown, ChevronUp, Phone, MessageSquare } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { LinkifiedText } from './LinkifiedText';
import type { ServicePost, WorkerBadge } from '../types';
import { BADGE_LABELS } from '../types';

interface ServicePostCardProps {
  post: ServicePost;
  style?: React.CSSProperties;
}

const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const CERT_LABEL: Record<string, { label: string; color: string }> = {
  none:        { label: 'No Certificate', color: '#6b7280' },
  in_progress: { label: 'Studying',       color: '#f59e0b' },
  certified:   { label: 'Certified ✓',    color: '#16a34a' },
};

function StarRating({ value }: { value: number }) {
  return (
    <span className="svc-star-row" aria-label={`${value} stars`}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          style={{
            width: 12,
            height: 12,
            color: s <= Math.round(value) ? '#f59e0b' : '#d1d5db',
            fill: s <= Math.round(value) ? '#f59e0b' : 'none',
          }}
        />
      ))}
      <span style={{ marginLeft: 4, fontSize: '0.75rem', fontWeight: 600 }}>{value.toFixed(1)}</span>
    </span>
  );
}

function formatPrice(post: ServicePost) {
  const per: Record<string, string> = {
    per_session: '/session',
    per_hour:    '/hr',
    per_day:     '/day',
    per_kg:      '/kg',
    negotiable:  ' (negotiable)',
  };
  if (post.priceMin === post.priceMax) {
    return `K${post.priceMin.toLocaleString()}${per[post.pricePer] || ''}`;
  }
  return `K${post.priceMin.toLocaleString()}–${post.priceMax.toLocaleString()}${per[post.pricePer] || ''}`;
}

export function ServicePostCard({ post, style }: ServicePostCardProps) {
  const { dispatch, openProfile } = useApp();
  const [expanded, setExpanded] = useState(false);
  const cert = CERT_LABEL[post.certificateStatus];
  const badgeLabel = BADGE_LABELS[post.workerBadge as WorkerBadge];
  const locationLabel = post.location.ward
    ? `${post.location.ward}, ${post.location.city}`
    : post.location.city;

  return (
    <div className="svc-card" style={style}>
      {/* Illustrative notice */}
      <div className="svc-illustrative-badge">Illustrative · Not a verified listing</div>

      {/* Header row */}
      <div className="svc-card-header">
        <div className="svc-worker-avatar" aria-hidden="true">
          {post.workerName.split(' ')[0][0]}
        </div>
        <div className="svc-card-identity">
          <button
            type="button"
            className="svc-worker-name svc-worker-link"
            onClick={() =>
              openProfile(post.workerId, {
                name: post.workerName,
                role: 'job_seeker',
                location: locationLabel,
                stars: post.workerStars,
                reviewCount: post.reviewCount,
                badge: post.workerBadge,
                certificateStatus: post.certificateStatus,
                coursesCompleted: post.courseBadges,
                skills: post.tags,
                bio: post.description,
              })
            }
          >
            {post.workerName}
          </button>
          <div className="svc-worker-meta">
            <StarRating value={post.workerStars} />
            <span className="svc-badge-pill">{badgeLabel}</span>
          </div>
        </div>
        <div className="svc-price-block">
          <span className="svc-price-value">{formatPrice(post)}</span>
        </div>
      </div>

      {/* Title */}
      <h3 className="svc-card-title">{post.title}</h3>

      {/* Meta row */}
      <div className="svc-meta-row">
        <span className="svc-meta-chip">
          <MapPin style={{ width: 11, height: 11 }} />
          {locationLabel}
        </span>
        <span
          className="svc-meta-chip"
          style={{ color: cert.color, borderColor: cert.color + '40', background: cert.color + '12' }}
        >
          {cert.label}
        </span>
        {post.reviewCount > 0 && (
          <span className="svc-meta-chip">
            <Star style={{ width: 10, height: 10 }} /> {post.reviewCount} reviews
          </span>
        )}
      </div>

      {/* Course badges */}
      {post.courseBadges.length > 0 && (
        <div className="svc-course-badges">
          {post.courseBadges.map((b) => (
            <span key={b} className="svc-course-badge">{b}</span>
          ))}
        </div>
      )}

      {/* Tag Along indicator */}
      {post.tagAlongMentorName && (
        <div className="svc-tag-along-indicator">
          <Users style={{ width: 12, height: 12 }} />
          <span>Tagged with <strong>{post.tagAlongMentorName}</strong></span>
        </div>
      )}

      {/* Availability days */}
      <div className="svc-avail-row">
        {DAYS_SHORT.map((d) => (
          <span
            key={d}
            className={`svc-day-chip ${post.availability.includes(d) ? 'svc-day-chip--active' : ''}`}
          >
            {d}
          </span>
        ))}
      </div>

      {/* Expand / collapse */}
      <button
        className="svc-expand-btn"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        {expanded ? (
          <><ChevronUp style={{ width: 14, height: 14 }} /> Less</>
        ) : (
          <><ChevronDown style={{ width: 14, height: 14 }} /> More info</>
        )}
      </button>

      {expanded && (
        <div className="svc-expanded">
          <p className="svc-description"><LinkifiedText text={post.description} /></p>

          <div className="svc-action-row">
            <a
              className="btn btn-primary svc-action-btn"
              href="tel:+260977000000"
              onClick={(e) => { e.preventDefault(); alert('Sign up to contact this worker.'); }}
            >
              <Phone style={{ width: 13, height: 13 }} /> Call / WhatsApp
            </a>
            <button
              className="btn btn-secondary svc-action-btn"
              onClick={() =>
                dispatch({
                  type: 'OPEN_CHAT_WITH',
                  thread: {
                    id: `chat-${post.id}`,
                    participantName: post.workerName,
                    participantRole: `${badgeLabel} · ${post.workerStars.toFixed(1)}⭐`,
                    location: locationLabel,
                    category: 'service',
                    subjectTitle: post.title,
                    subjectMeta: formatPrice(post),
                    verified: post.certificateStatus === 'certified',
                  },
                  initialPrompt: `Hi! I'm ${post.workerName}. Thanks for checking out "${post.title}". How can I help you?`,
                })
              }
            >
              <MessageSquare style={{ width: 13, height: 13 }} /> Message
            </button>
          </div>
          <span className="svc-posted-label">
            <Clock style={{ width: 10, height: 10 }} /> Posted {post.postedAt} · Illustrative data
          </span>
        </div>
      )}
    </div>
  );
}


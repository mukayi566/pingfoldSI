// ============================================================
// LinkifiedText – Turns URLs inside plain text into clickable
// links that open inside the PingFold In-App Web Browser
// ============================================================
import { ExternalLink } from 'lucide-react';
import { useApp } from '../store/AppContext';

const URL_REGEX = /(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi;

interface LinkifiedTextProps {
  text: string;
}

export function LinkifiedText({ text }: LinkifiedTextProps) {
  const { openBrowser } = useApp();
  const parts = text.split(URL_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        if (/^(https?:\/\/|www\.)/i.test(part)) {
          // Strip trailing punctuation like ., ), !
          const clean = part.replace(/[.,!?;:)]+$/, '');
          const trailing = part.slice(clean.length);
          const href = /^https?:\/\//i.test(clean) ? clean : `https://${clean}`;

          return (
            <span key={idx}>
              <a
                href={href}
                className="pf-inline-link"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openBrowser(href);
                }}
              >
                <span>{clean}</span>
                <ExternalLink style={{ width: 11, height: 11, flexShrink: 0 }} />
              </a>
              {trailing}
            </span>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}

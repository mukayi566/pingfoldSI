// ============================================================
// InAppBrowserModal – Split-Screen Web Browser for PingFold
// Splits the screen within the web app so users can browse
// external links (e.g. zra.org.zm) side-by-side with forms/chats.
// ============================================================
import { useState, useEffect } from 'react';
import {
  X, ExternalLink, RefreshCw, Lock, AlertTriangle, Copy, Check, Globe,
  ArrowRight, Maximize2, Minimize2,
} from 'lucide-react';
import { useApp } from '../store/AppContext';

interface InAppBrowserModalProps {
  maximized?: boolean;
  onToggleMaximize?: () => void;
}

export function InAppBrowserModal({ maximized = false, onToggleMaximize }: InAppBrowserModalProps) {
  const { state, dispatch, openBrowser } = useApp();
  const { browserUrl, browserTitle } = state;

  const [addressInput, setAddressInput] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (browserUrl) {
      setAddressInput(browserUrl);
      setLoading(true);
      setCopied(false);
    }
  }, [browserUrl]);

  if (!browserUrl) return null;

  const isHttps = browserUrl.startsWith('https://');

  function close() {
    dispatch({ type: 'CLOSE_BROWSER' });
  }

  function handleNavigate(e: React.FormEvent) {
    e.preventDefault();
    const raw = addressInput.trim();
    if (!raw) return;
    openBrowser(raw);
    setReloadKey((k) => k + 1);
    setLoading(true);
  }

  function handleCopy() {
    if (!browserUrl) return;
    navigator.clipboard?.writeText(browserUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <aside
      className={`inapp-split-pane ${maximized ? 'inapp-split-pane--max' : ''}`}
      role="region"
      aria-label={browserTitle || 'PingFold Split-Screen Web Browser'}
    >
      {/* Top Browser Bar */}
      <header className="inapp-browser-bar">
        <div className="inapp-browser-brand">
          <Globe style={{ width: 15, height: 15, color: 'var(--pf-blue)' }} />
          <span className="inapp-browser-title">
            {browserTitle || 'PingFold Browser'}
          </span>
        </div>

        <form className="inapp-browser-address-form" onSubmit={handleNavigate}>
          <span className="inapp-browser-sec-icon" title={isHttps ? 'Secure HTTPS' : 'Unencrypted HTTP'}>
            {isHttps ? (
              <Lock style={{ width: 12, height: 12, color: '#16a34a' }} />
            ) : (
              <AlertTriangle style={{ width: 12, height: 12, color: '#f59e0b' }} />
            )}
          </span>
          <input
            type="text"
            className="inapp-browser-address-input"
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            aria-label="Website URL"
          />
          <button type="submit" className="inapp-browser-go-btn" aria-label="Go to URL">
            <ArrowRight style={{ width: 13, height: 13 }} />
          </button>
        </form>

        <div className="inapp-browser-actions">
          <button
            type="button"
            className="btn-icon"
            onClick={() => {
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
            title="Reload page"
            aria-label="Reload page"
          >
            <RefreshCw style={{ width: 14, height: 14 }} />
          </button>
          <button
            type="button"
            className="btn-icon"
            onClick={handleCopy}
            title="Copy link"
            aria-label="Copy link"
          >
            {copied ? (
              <Check style={{ width: 14, height: 14, color: '#16a34a' }} />
            ) : (
              <Copy style={{ width: 14, height: 14 }} />
            )}
          </button>
          {onToggleMaximize && (
            <button
              type="button"
              className="btn-icon"
              onClick={onToggleMaximize}
              title={maximized ? 'Restore split screen' : 'Expand full screen'}
              aria-label={maximized ? 'Restore split screen' : 'Expand full screen'}
            >
              {maximized ? (
                <Minimize2 style={{ width: 14, height: 14 }} />
              ) : (
                <Maximize2 style={{ width: 14, height: 14 }} />
              )}
            </button>
          )}
          <a
            href={browserUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-bypass-inapp="true"
            className="btn btn-primary btn-sm inapp-browser-ext-btn"
            title="Open in your device web browser"
          >
            <span>Open Tab</span>
            <ExternalLink style={{ width: 12, height: 12 }} />
          </a>
          <button
            type="button"
            className="opp-detail-close"
            style={{ position: 'static' }}
            onClick={close}
            aria-label="Close split browser"
          >
            <X style={{ width: 15, height: 15 }} />
          </button>
        </div>
      </header>

      {/* Helpful notice for sites with X-Frame-Options */}
      <div className="inapp-browser-notice">
        <span>
          Split-screen browser active. If this site blocks embedded viewing, click{' '}
          <a
            href={browserUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-bypass-inapp="true"
            style={{ color: 'var(--pf-blue)', fontWeight: 700 }}
          >
            Open Tab ↗
          </a>
          .
        </span>
      </div>

      {/* Viewport */}
      <div className="inapp-browser-viewport">
        {loading && (
          <div className="inapp-browser-loading">
            <div className="inapp-browser-spinner" />
            <span>Loading {browserUrl}…</span>
          </div>
        )}
        <iframe
          key={`${browserUrl}-${reloadKey}`}
          src={browserUrl}
          title={browserTitle || browserUrl}
          className="inapp-browser-iframe"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
          onLoad={() => setLoading(false)}
        />
      </div>
    </aside>
  );
}

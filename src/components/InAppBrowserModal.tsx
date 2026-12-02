// ============================================================
// InAppBrowserModal – Split-Screen Agent Virtual Desktop & Web Browser
// Opens clicked external links inside the agent's Daytona virtual
// desktop (noVNC) and renders it side-by-side within PingFold.
// ============================================================
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  X, ExternalLink, RefreshCw, Lock, AlertTriangle, Copy, Check, Globe,
  ArrowRight, Maximize2, Minimize2, Monitor,
} from 'lucide-react';
import { useApp } from '../store/AppContext';

interface InAppBrowserModalProps {
  maximized?: boolean;
  onToggleMaximize?: () => void;
}

type BrowserMode = 'daytona' | 'iframe';

interface DaytonaSessionInfo {
  sandboxId: string;
  vncUrl: string;
  previewUrl: string;
  targetUrl: string;
  browserUsed: string;
}

export function InAppBrowserModal({ maximized = false, onToggleMaximize }: InAppBrowserModalProps) {
  const { state, dispatch, openBrowser } = useApp();
  const { browserUrl, browserTitle } = state;

  const [addressInput, setAddressInput] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<BrowserMode>('daytona');
  const [daytonaSession, setDaytonaSession] = useState<DaytonaSessionInfo | null>(null);
  const [daytonaError, setDaytonaError] = useState<string | null>(null);
  const requestSeqRef = useRef(0);

  const launchInDaytonaDesktop = useCallback(async (targetUrl: string) => {
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setDaytonaError(null);

    try {
      const response = await fetch('/api/daytona/open-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });
      const data = (await response.json()) as Partial<DaytonaSessionInfo> & { error?: string };

      if (seq !== requestSeqRef.current) return;

      if (!response.ok || !data.vncUrl) {
        throw new Error(data.error || `Failed to open URL in Daytona virtual desktop (HTTP ${response.status})`);
      }

      setDaytonaSession({
        sandboxId: data.sandboxId || '',
        vncUrl: data.vncUrl,
        previewUrl: data.previewUrl || data.vncUrl,
        targetUrl: data.targetUrl || targetUrl,
        browserUsed: data.browserUsed || 'browser',
      });
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      setDaytonaError(err instanceof Error ? err.message : 'Unable to connect to Daytona virtual desktop.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!browserUrl) return;
    setAddressInput(browserUrl);
    setCopied(false);

    if (mode === 'daytona') {
      void launchInDaytonaDesktop(browserUrl);
    } else {
      setDaytonaError(null);
      setLoading(true);
    }
  }, [browserUrl, mode, reloadKey, launchInDaytonaDesktop]);

  if (!browserUrl) return null;

  const isHttps = browserUrl.startsWith('https://');
  const activeFrameUrl = mode === 'daytona' ? daytonaSession?.vncUrl ?? null : browserUrl;

  function close() {
    dispatch({ type: 'CLOSE_BROWSER' });
  }

  function handleNavigate(e: React.FormEvent) {
    e.preventDefault();
    const raw = addressInput.trim();
    if (!raw) return;
    openBrowser(raw);
    setReloadKey((k) => k + 1);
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
      aria-label={browserTitle || 'PingFold Agent Virtual Desktop'}
    >
      {/* Top Browser Bar */}
      <header className="inapp-browser-bar">
        <div className="inapp-browser-brand">
          {mode === 'daytona' ? (
            <Monitor style={{ width: 15, height: 15, color: 'var(--pf-blue)' }} />
          ) : (
            <Globe style={{ width: 15, height: 15, color: 'var(--pf-blue)' }} />
          )}
          <span className="inapp-browser-title">
            {browserTitle || (mode === 'daytona' ? 'Agent Virtual Desktop' : 'PingFold Browser')}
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
            className="btn btn-sm"
            style={{ fontSize: '0.72rem', padding: '4px 8px' }}
            onClick={() => setMode((m) => (m === 'daytona' ? 'iframe' : 'daytona'))}
            title={mode === 'daytona' ? 'Switch to direct iframe' : 'Switch to Daytona virtual desktop'}
          >
            {mode === 'daytona' ? 'Daytona Desktop' : 'Direct Iframe'}
          </button>
          <button
            type="button"
            className="btn-icon"
            onClick={() => setReloadKey((k) => k + 1)}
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

      {/* Status / Notice Bar */}
      <div className="inapp-browser-notice">
        {mode === 'daytona' ? (
          <span>
            {daytonaSession
              ? `Agent Virtual Desktop active (${daytonaSession.browserUsed} · sandbox ${daytonaSession.sandboxId.slice(0, 8)}). `
              : 'Opening link inside agent’s Daytona virtual desktop. '}
            <a
              href={browserUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-bypass-inapp="true"
              style={{ color: 'var(--pf-blue)', fontWeight: 700 }}
            >
              Open Tab ↗
            </a>
          </span>
        ) : (
          <span>
            Direct iframe mode. If this site blocks embedded viewing, switch to{' '}
            <button
              type="button"
              onClick={() => setMode('daytona')}
              style={{ color: 'var(--pf-blue)', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              Daytona Desktop
            </button>{' '}
            or click{' '}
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
        )}
      </div>

      {/* Viewport */}
      <div className="inapp-browser-viewport">
        {daytonaError && mode === 'daytona' ? (
          <div className="inapp-browser-loading" style={{ padding: 24, textAlign: 'center', gap: 12 }}>
            <AlertTriangle style={{ width: 28, height: 28, color: '#f59e0b' }} />
            <div style={{ fontWeight: 600 }}>Daytona Virtual Desktop Unavailable</div>
            <div style={{ fontSize: '0.85rem', maxWidth: 420, opacity: 0.85 }}>{daytonaError}</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Retry Virtual Desktop
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setMode('iframe')}
              >
                Use Direct Iframe
              </button>
            </div>
          </div>
        ) : (
          <>
            {loading && (
              <div className="inapp-browser-loading">
                <div className="inapp-browser-spinner" />
                <span>
                  {mode === 'daytona'
                    ? `Launching agent virtual desktop & opening ${browserUrl}…`
                    : `Loading ${browserUrl}…`}
                </span>
              </div>
            )}
            {activeFrameUrl && (
              <iframe
                key={`${activeFrameUrl}-${reloadKey}`}
                src={activeFrameUrl}
                title={browserTitle || browserUrl}
                className="inapp-browser-iframe"
                sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
                onLoad={() => setLoading(false)}
              />
            )}
          </>
        )}
      </div>
    </aside>
  );
}

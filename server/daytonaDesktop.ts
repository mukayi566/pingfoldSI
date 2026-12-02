// ============================================================
// PingFold AI – Daytona Virtual Desktop Browser Service
// Server-side handler that provisions a Daytona sandbox with
// Computer Use (Xvfb + XFCE4 + x11vnc + noVNC) and opens
// clicked external URLs inside the sandboxed desktop browser.
// ============================================================

import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { Daytona, type Sandbox } from '@daytona/sdk';

const SANDBOX_LABELS = {
  app: 'pingfold',
  role: 'virtual-desktop',
} as const;

const DEFAULT_NOVNC_PORT = 6080;
const PREVIEW_TTL_SECONDS = 3600;

export interface DesktopOpenResult {
  sandboxId: string;
  vncUrl: string;
  previewUrl: string;
  targetUrl: string;
  browserUsed: string;
  status: 'ready';
}

let cachedSandboxId: string | null = null;
let cachedBrowserBin: string | null = null;
let pendingOpenPromise: Promise<DesktopOpenResult> | null = null;

function readDaytonaApiKey(env: Record<string, string> = {}): string | undefined {
  const fromEnv = (env.DAYTONA_API_KEY || process.env.DAYTONA_API_KEY || '').trim();
  if (fromEnv) return fromEnv;

  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^\s*DAYTONA_API_KEY\s*=\s*(.+)\s*$/m);
    if (match?.[1]) {
      return match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return undefined;
}

function createDaytonaClient(env: Record<string, string> = {}): Daytona {
  const apiKey = readDaytonaApiKey(env);
  if (!apiKey) {
    throw new Error(
      'DAYTONA_API_KEY is not set. Add it to .env from https://app.daytona.io/dashboard/keys.',
    );
  }
  const target = (env.DAYTONA_TARGET || process.env.DAYTONA_TARGET || '').trim() || undefined;
  const apiUrl = (env.DAYTONA_API_URL || process.env.DAYTONA_API_URL || '').trim() || undefined;
  return new Daytona({ apiKey, ...(target ? { target } : {}), ...(apiUrl ? { apiUrl } : {}) });
}

function normalizeUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) throw new Error('URL is required');
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function shellEscape(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}

async function getOrCreateDesktopSandbox(
  daytona: Daytona,
  env: Record<string, string> = {},
): Promise<Sandbox> {
  const configuredSandboxId = (
    env.DAYTONA_SANDBOX_ID ||
    process.env.DAYTONA_SANDBOX_ID ||
    ''
  ).trim();
  const targetId = cachedSandboxId || configuredSandboxId;

  if (targetId) {
    try {
      const existing = await daytona.get(targetId);
      if (existing.state !== 'started') {
        await existing.start();
      }
      cachedSandboxId = existing.id;
      return existing;
    } catch {
      cachedSandboxId = null;
      cachedBrowserBin = null;
    }
  }

  const listResult = await daytona.list();
  const items = Array.isArray(listResult)
    ? listResult
    : ((listResult as { items?: Sandbox[] }).items ?? []);

  let sandbox = items.find(
    (s) =>
      (s.labels?.app === SANDBOX_LABELS.app && s.labels?.role === SANDBOX_LABELS.role) ||
      s.name === 'pingfold-sandbox',
  );

  if (!sandbox) {
    sandbox = await daytona.create({
      labels: { ...SANDBOX_LABELS },
      autoStopInterval: 15,
    });
  } else if (sandbox.state !== 'started') {
    await sandbox.start();
  }

  cachedSandboxId = sandbox.id;
  return sandbox;
}

async function ensureComputerUseRunning(sandbox: Sandbox): Promise<void> {
  try {
    const res = await sandbox.computerUse.getStatus();
    const s = res?.status as unknown;
    if (
      s === 'running' ||
      (typeof s === 'object' &&
        s !== null &&
        (s as { novnc?: { Running?: boolean }; xvfb?: { Running?: boolean } }).novnc?.Running &&
        (s as { xvfb?: { Running?: boolean } }).xvfb?.Running)
    ) {
      return;
    }
  } catch {
    // Fall through and start computerUse
  }
  await sandbox.computerUse.start();
}

async function detectDisplay(sandbox: Sandbox): Promise<string> {
  const res = await sandbox.process.executeCommand(
    `ps aux | grep -oE 'Xvfb :[0-9]+' | head -n1 | awk '{print $2}'`,
  );
  const detected = (res.result || '').trim();
  return detected.startsWith(':') ? detected : ':1';
}

async function ensureBrowserInstalled(sandbox: Sandbox): Promise<string> {
  if (cachedBrowserBin) {
    const verify = await sandbox.process.executeCommand(`command -v ${cachedBrowserBin} || true`);
    if ((verify.result || '').trim()) {
      return cachedBrowserBin;
    }
    cachedBrowserBin = null;
  }

  const findCmd = `for b in chromium chromium-browser google-chrome firefox firefox-esr; do command -v "$b" && break; done`;
  const found = await sandbox.process.executeCommand(findCmd);
  const existing = (found.result || '').trim().split('\n')[0]?.trim();
  if (existing) {
    cachedBrowserBin = path.posix.basename(existing);
    return cachedBrowserBin;
  }

  // Install a lightweight GUI browser in the sandbox if none is present
  const installRes = await sandbox.process.executeCommand(
    'sudo apt-get update -qq && (sudo apt-get install -y -qq chromium || sudo apt-get install -y -qq chromium-browser || sudo apt-get install -y -qq firefox-esr)',
  );
  if (installRes.exitCode !== 0) {
    throw new Error(`Failed to install a browser in Daytona sandbox: ${installRes.result}`);
  }

  const after = await sandbox.process.executeCommand(findCmd);
  const installed = (after.result || '').trim().split('\n')[0]?.trim();
  if (!installed) {
    throw new Error('No GUI browser binary found after installation in Daytona sandbox.');
  }
  cachedBrowserBin = path.posix.basename(installed);
  return cachedBrowserBin;
}

async function detectNoVncPort(sandbox: Sandbox): Promise<number> {
  const res = await sandbox.process.executeCommand(
    `(ss -tlnp 2>/dev/null || netstat -tlnp 2>/dev/null) | grep -E 'novnc|websockify|6080' | grep -oE ':[0-9]+' | head -n1 | tr -d ':'`,
  );
  const port = Number.parseInt((res.result || '').trim(), 10);
  return Number.isFinite(port) && port > 0 ? port : DEFAULT_NOVNC_PORT;
}

function buildVncViewerUrl(signedUrl: string): string {
  const url = new URL(signedUrl);
  if (url.pathname === '/' || url.pathname === '') {
    url.pathname = '/vnc.html';
  }
  url.searchParams.set('autoconnect', 'true');
  url.searchParams.set('resize', 'scale');
  return url.toString();
}

export async function openUrlInDesktop(
  rawUrl: string,
  env: Record<string, string> = {},
): Promise<DesktopOpenResult> {
  const targetUrl = normalizeUrl(rawUrl);

  // Serialize concurrent requests so two rapid clicks don't race sandbox creation
  const run = async (): Promise<DesktopOpenResult> => {
    const daytona = createDaytonaClient(env);
    const sandbox = await getOrCreateDesktopSandbox(daytona, env);
    await ensureComputerUseRunning(sandbox);

    const [display, browserBin, noVncPort] = await Promise.all([
      detectDisplay(sandbox),
      ensureBrowserInstalled(sandbox),
      detectNoVncPort(sandbox),
    ]);

    const flags = browserBin.includes('firefox')
      ? '--new-tab'
      : '--no-sandbox --disable-dev-shm-usage --no-first-run --start-maximized';

    const launchCmd = `DISPLAY=${display} nohup ${browserBin} ${flags} ${shellEscape(targetUrl)} >/tmp/pingfold-browser.log 2>&1 </dev/null &`;
    await sandbox.process.executeCommand(launchCmd);

    const signed = await sandbox.getSignedPreviewUrl(noVncPort, PREVIEW_TTL_SECONDS);
    return {
      sandboxId: sandbox.id,
      vncUrl: buildVncViewerUrl(signed.url),
      previewUrl: signed.url,
      targetUrl,
      browserUsed: browserBin,
      status: 'ready',
    };
  };

  if (pendingOpenPromise) {
    await pendingOpenPromise.catch(() => undefined);
  }
  pendingOpenPromise = run().finally(() => {
    pendingOpenPromise = null;
  });
  return pendingOpenPromise;
}

export async function stopDesktopSandbox(env: Record<string, string> = {}): Promise<{ stopped: boolean }> {
  if (!cachedSandboxId) return { stopped: false };
  const daytona = createDaytonaClient(env);
  const sandbox = await daytona.get(cachedSandboxId);
  await sandbox.computerUse.stop().catch(() => undefined);
  await sandbox.stop().catch(() => undefined);
  cachedSandboxId = null;
  cachedBrowserBin = null;
  return { stopped: true };
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

export function createDaytonaMiddleware(env: Record<string, string> = {}) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const reqUrl = req.url?.split('?')[0];
    if (!reqUrl?.startsWith('/api/daytona/')) {
      next();
      return;
    }

    try {
      if (req.method === 'POST' && reqUrl === '/api/daytona/open-url') {
        const body = await readJsonBody(req);
        const url = typeof body.url === 'string' ? body.url : '';
        const result = await openUrlInDesktop(url, env);
        sendJson(res, 200, result);
        return;
      }

      if (req.method === 'POST' && reqUrl === '/api/daytona/stop') {
        const result = await stopDesktopSandbox(env);
        sendJson(res, 200, result);
        return;
      }

      if (req.method === 'GET' && reqUrl === '/api/daytona/status') {
        sendJson(res, 200, {
          configured: Boolean(readDaytonaApiKey(env)),
          sandboxId: cachedSandboxId,
          browserUsed: cachedBrowserBin,
        });
        return;
      }

      sendJson(res, 404, { error: 'Unknown Daytona endpoint' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Daytona virtual desktop error';
      const statusCode =
        typeof (err as { statusCode?: unknown })?.statusCode === 'number'
          ? (err as { statusCode: number }).statusCode
          : 500;
      sendJson(res, statusCode >= 400 && statusCode < 600 ? statusCode : 500, {
        error: message,
        statusCode,
      });
    }
  };
}

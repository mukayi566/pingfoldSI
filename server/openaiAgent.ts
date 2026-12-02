// ============================================================
// PingFold AI – OpenAI Main-Screen Agent Middleware
// Proxies main-screen agent requests to OpenAI Chat Completions
// using OPENAI_API_KEY from .env / server environment.
// ============================================================

import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';

export interface OpenAiAgentAction {
  type: 'navigate' | 'modal' | 'tab' | 'browser';
  module?: string;
  modal?: string;
  tab?: string;
  url?: string;
  label: string;
}

export interface OpenAiAgentPayload {
  reply: string;
  actions: OpenAiAgentAction[];
  autoOpenUrl?: string;
  model: string;
}

function readOpenAiApiKey(env: Record<string, string> = {}): string | undefined {
  const fromEnv = (env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || '').trim();
  if (fromEnv) return fromEnv;

  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^\s*OPENAI_API_KEY\s*=\s*(.+)\s*$/m);
    if (match?.[1]) {
      return match[1].trim().replace(/^["']|["']$/g, '');
    }
  }
  return undefined;
}

const SYSTEM_PROMPT = `You are PingFold AI, the helpful assistant on the PingFold main screen (a Zambian opportunities, youth services, business, payments, and scam-shield platform).

Respond concisely and helpfully in JSON with this exact schema:
{
  "reply": "Clear, friendly answer for the user (markdown supported).",
  "actions": [
    // Optional 0-3 quick action buttons relevant to the request:
    // {"type":"navigate","module":"collaborations|messages|profile|business|pay|shield|connectors|activity|settings","label":"Button label"}
    // {"type":"modal","modal":"signup|courses|post_service|tag_along","label":"Button label"}
    // {"type":"tab","tab":"services","label":"Button label"}
    // {"type":"browser","url":"https://...","label":"🌐 Open ..."}
  ],
  "autoOpenUrl": "Optional https:// URL if the user explicitly asked to open/visit/browse a website in the virtual desktop"
}

Guidelines:
- Keep "reply" concise (2-5 sentences) and grounded in Zambian context (ZMW, Lusaka, Copperbelt, ZRA/TPIN, piece jobs, tenders, youth services, PingFold Shield/Pay/Business).
- If the user asks to open or visit a website/URL, include a "browser" action and set "autoOpenUrl" to that https:// URL so it opens in the agent's Daytona virtual desktop.
- Return ONLY valid JSON.`;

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

export async function callOpenAiAgent(
  query: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = [],
  env: Record<string, string> = {},
): Promise<OpenAiAgentPayload> {
  const apiKey = readOpenAiApiKey(env);
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured in .env or server environment.');
  }

  const model = (env.OPENAI_MODEL || process.env.OPENAI_MODEL || 'gpt-4o-mini').trim();
  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.slice(-6),
    { role: 'user', content: query },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages,
    }),
  });

  const data = (await response.json()) as {
    error?: { message?: string };
    choices?: Array<{ message?: { content?: string } }>;
  };

  if (!response.ok) {
    throw new Error(data.error?.message || `OpenAI API error (HTTP ${response.status})`);
  }

  const rawContent = data.choices?.[0]?.message?.content || '{}';
  const parsed = JSON.parse(rawContent) as Partial<OpenAiAgentPayload>;

  return {
    reply: typeof parsed.reply === 'string' && parsed.reply.trim() ? parsed.reply : 'Here is what I found on PingFold.',
    actions: Array.isArray(parsed.actions) ? parsed.actions : [],
    autoOpenUrl: typeof parsed.autoOpenUrl === 'string' && /^https?:\/\//i.test(parsed.autoOpenUrl)
      ? parsed.autoOpenUrl
      : undefined,
    model,
  };
}

export function createOpenAiMiddleware(env: Record<string, string> = {}) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const reqUrl = req.url?.split('?')[0];
    if (reqUrl !== '/api/ai/chat') {
      next();
      return;
    }

    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }

    try {
      const body = await readJsonBody(req);
      const query = typeof body.query === 'string' ? body.query.trim() : '';
      if (!query) {
        sendJson(res, 400, { error: 'query is required' });
        return;
      }
      const history = Array.isArray(body.history)
        ? (body.history as Array<{ role: 'user' | 'assistant'; content: string }>)
        : [];
      const result = await callOpenAiAgent(query, history, env);
      sendJson(res, 200, result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'OpenAI agent error';
      sendJson(res, 500, { error: message });
    }
  };
}

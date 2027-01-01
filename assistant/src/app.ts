import { createHash, randomBytes } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { z } from 'zod';
import { AnswerError, type ChatEvent, type ChatMessage } from './chat';

export interface Options {
  origins: string[];
  /** Native apps send no Origin header. */
  allowApps?: boolean;
  /** Number of reverse proxies in front of the service; 0 ignores X-Forwarded-For. */
  proxies: number;
  perClient: number;
  perDay: number;
  answer: (messages: ChatMessage[], signal: AbortSignal, stamp?: number) => AsyncIterable<ChatEvent>;
  log?: (entry: Record<string, unknown>) => void;
}

const MAX_BYTES = 64 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const body = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(12000) })).min(1).max(20),
  /** Station whose article the visitor came from. */
  stamp: z.number().int().min(1).max(222).optional(),
}).refine(({ messages }) => messages.every((message, index) => message.role === (index % 2 ? 'assistant' : 'user')) && messages.length % 2 === 1, 'Messages must alternate and end with the visitor')
  .refine(({ messages }) => messages.every((message) => message.role === 'assistant' || message.content.length <= 1000), 'Questions may have up to 1000 characters');

class Refusal extends Error { constructor(readonly status: number, message: string) { super(message); } }

async function readJson(request: IncomingMessage): Promise<unknown> {
  if (!/^application\/json\b/.test(request.headers['content-type'] ?? '')) throw new Refusal(415, 'JSON erwartet');
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > MAX_BYTES) throw new Refusal(413, 'Die Unterhaltung ist zu lang. Starte bitte eine neue.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new Refusal(400, 'Ungültige Anfrage'); }
}

/** Keeps addresses only as salted hashes, in memory, for the length of the window. */
export function createVisitorLimit(perClient: number) {
  const salt = randomBytes(16);
  const visits = new Map<string, number[]>();
  return {
    size: () => visits.size,
    forget() {
      for (const [key, times] of visits) if (times.at(-1)! <= Date.now() - WINDOW_MS) visits.delete(key);
    },
    admit(address: string): boolean {
      const now = Date.now();
      const key = createHash('sha256').update(salt).update(address).digest('base64url');
      const recent = (visits.get(key) ?? []).filter((time) => time > now - WINDOW_MS);
      if (recent.length >= perClient) return false;
      visits.set(key, [...recent, now]);
      return true;
    },
  };
}

export function createApp(options: Options) {
  const log = options.log ?? ((entry) => console.log(JSON.stringify(entry)));
  const visitors = createVisitorLimit(options.perClient);
  let day = '';
  let today = 0;

  function address(request: IncomingMessage) {
    const forwarded = String(request.headers['x-forwarded-for'] ?? '').split(',').map((part) => part.trim()).filter(Boolean);
    return (options.proxies && forwarded.at(-options.proxies)) || request.socket.remoteAddress || '';
  }

  function admit(request: IncomingMessage) {
    const date = new Date().toISOString().slice(0, 10);
    if (date !== day) { day = date; today = 0; }
    if (today >= options.perDay) throw new Refusal(503, 'Der Assistent hat sein Tageslimit erreicht. Morgen ist er wieder da.');
    if (!visitors.admit(address(request))) throw new Refusal(429, 'Das waren viele Fragen auf einmal. Mach kurz Pause und versuch es in ein paar Minuten wieder.');
    today += 1;
  }

  async function handle(request: IncomingMessage, response: ServerResponse) {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    if (path === '/healthz' && request.method === 'GET') { response.end('ok'); return; }
    if (path !== '/chat') throw new Refusal(404, 'Nicht gefunden');
    const origin = request.headers.origin;
    response.setHeader('Vary', 'Origin');
    if (origin ? !options.origins.includes(origin) : !options.allowApps) throw new Refusal(403, 'Diese Website darf den Assistenten nicht verwenden');
    if (origin) response.setHeader('Access-Control-Allow-Origin', origin);
    if (request.method === 'OPTIONS') {
      response.writeHead(204, { 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' }).end();
      return;
    }
    if (request.method !== 'POST') throw new Refusal(405, 'Nicht erlaubt');
    const parsed = body.safeParse(await readJson(request));
    if (!parsed.success) throw new Refusal(400, 'Ungültige Anfrage');
    admit(request);

    const abort = new AbortController();
    response.on('close', () => abort.abort());
    const timeout = setTimeout(() => abort.abort(), 90_000);
    const started = Date.now();
    response.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'X-Accel-Buffering': 'no' });
    const send = (event: ChatEvent) => { if (!response.writableEnded) response.write(`${JSON.stringify(event)}\n`); };
    try {
      for await (const event of options.answer(parsed.data.messages, abort.signal, parsed.data.stamp)) send(event);
      log({ event: 'answer', ms: Date.now() - started });
    } catch (error) {
      if (response.destroyed) { log({ event: 'cancelled', ms: Date.now() - started }); return; }
      const { status, requestID } = error as { status?: number; requestID?: string };
      // No upstream message here: it can quote what visitors wrote.
      const code = error instanceof AnswerError ? error.code : abort.signal.aborted ? 'timeout' : status ? 'gateway' : 'internal';
      log({ event: 'failed', code, status, requestId: requestID, ms: Date.now() - started });
      send({ type: 'error', text: 'Der Assistent antwortet gerade nicht. Versuch es später noch einmal oder nutze die Suche.' });
    } finally {
      clearTimeout(timeout);
      response.end();
    }
  }

  const server = createServer((request, response) => {
    handle(request, response).catch((error: unknown) => {
      const refusal = error instanceof Refusal ? error : new Refusal(500, 'Interner Fehler');
      if (!(error instanceof Refusal)) log({ event: 'crash', name: error instanceof Error ? error.name : 'unknown' });
      if (response.headersSent) { response.end(); return; }
      response.writeHead(refusal.status, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' }).end(JSON.stringify({ error: refusal.message }));
    });
  });
  const cleanup = setInterval(visitors.forget, 60_000).unref();
  server.on('close', () => clearInterval(cleanup));
  return server;
}

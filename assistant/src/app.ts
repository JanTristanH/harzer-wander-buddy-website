import { createHash, randomBytes } from 'node:crypto';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { z } from 'zod';
import type { ChatEvent, ChatMessage } from './chat';

export interface Options {
  origins: string[];
  /** Number of reverse proxies in front of the service; 0 ignores X-Forwarded-For. */
  proxies: number;
  perClient: number;
  perDay: number;
  answer: (messages: ChatMessage[], signal: AbortSignal) => AsyncIterable<ChatEvent>;
  log?: (entry: Record<string, unknown>) => void;
}

const MAX_BYTES = 64 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const body = z.object({
  messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(12000) })).min(1).max(20),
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

export function createApp(options: Options) {
  const log = options.log ?? ((entry) => console.log(JSON.stringify(entry)));
  // Addresses are only kept as salted hashes, in memory, for the length of the window.
  const salt = randomBytes(16);
  const clients = new Map<string, number[]>();
  let day = '';
  let today = 0;

  function clientKey(request: IncomingMessage) {
    const forwarded = String(request.headers['x-forwarded-for'] ?? '').split(',').map((part) => part.trim()).filter(Boolean);
    const address = (options.proxies && forwarded.at(-options.proxies)) || request.socket.remoteAddress || '';
    return createHash('sha256').update(salt).update(address).digest('base64url');
  }

  function admit(request: IncomingMessage) {
    const now = Date.now();
    for (const [key, times] of clients) if (times.at(-1)! < now - WINDOW_MS) clients.delete(key);
    const key = clientKey(request);
    const recent = (clients.get(key) ?? []).filter((time) => time > now - WINDOW_MS);
    if (recent.length >= options.perClient) throw new Refusal(429, 'Das waren viele Fragen auf einmal. Mach kurz Pause und versuch es in ein paar Minuten wieder.');
    const date = new Date(now).toISOString().slice(0, 10);
    if (date !== day) { day = date; today = 0; }
    if (today >= options.perDay) throw new Refusal(503, 'Der Assistent hat sein Tageslimit erreicht. Morgen ist er wieder da.');
    today += 1;
    clients.set(key, [...recent, now]);
  }

  async function handle(request: IncomingMessage, response: ServerResponse) {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    if (path === '/healthz' && request.method === 'GET') { response.end('ok'); return; }
    if (path !== '/chat') throw new Refusal(404, 'Nicht gefunden');
    const origin = request.headers.origin;
    response.setHeader('Vary', 'Origin');
    if (!origin || !options.origins.includes(origin)) throw new Refusal(403, 'Diese Website darf den Assistenten nicht verwenden');
    response.setHeader('Access-Control-Allow-Origin', origin);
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
      for await (const event of options.answer(parsed.data.messages, abort.signal)) send(event);
      log({ event: 'answer', ms: Date.now() - started });
    } catch (error) {
      if (response.destroyed) { log({ event: 'cancelled', ms: Date.now() - started }); return; }
      const { type, status, message } = error as { type?: string; status?: number; message?: string };
      // Gateway's message names the limit and where to fix it. Never log what visitors wrote.
      log({ event: 'failed', type, status, message: String(message).slice(0, 500), ms: Date.now() - started });
      send({ type: 'error', text: 'Der Assistent antwortet gerade nicht. Versuch es später noch einmal oder nutze die Suche.' });
    } finally {
      clearTimeout(timeout);
      response.end();
    }
  }

  return createServer((request, response) => {
    handle(request, response).catch((error: unknown) => {
      const refusal = error instanceof Refusal ? error : new Refusal(500, 'Interner Fehler');
      if (!(error instanceof Refusal)) log({ event: 'crash', message: String(error).slice(0, 300) });
      if (response.headersSent) { response.end(); return; }
      response.writeHead(refusal.status, { 'Content-Type': 'application/json; charset=utf-8', Connection: 'close' }).end(JSON.stringify({ error: refusal.message }));
    });
  });
}

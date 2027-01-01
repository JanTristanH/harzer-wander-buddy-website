import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request as httpRequest } from 'node:http';
import type { AddressInfo } from 'node:net';
import test from 'node:test';
import { createApp, createVisitorLimit, type Options } from '../src/app';
import { chat, type ChatEvent, type ChatMessage } from '../src/chat';
import { ask, buildMessages, type Turn } from '../web/client';

const ORIGIN = 'https://www.example.test';

async function start(t: { after: (fn: () => void) => void }, options: Partial<Options> = {}) {
  const logs: Record<string, unknown>[] = [];
  const server = createApp({
    origins: [ORIGIN], proxies: 0, perClient: 100, perDay: 100, log: (entry) => logs.push(entry),
    async *answer() { yield { type: 'text', text: 'root = Answer([])' }; yield { type: 'done' }; }, ...options,
  }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const post = (body: unknown, headers: Record<string, string> = {}) => fetch(`${url}/chat`, { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { url, post, logs };
}
const hello = { messages: [{ role: 'user', content: 'Hallo' }] };

test('streams events to an allowed website only', async (t) => {
  const { url, post } = await start(t);
  const reply = await post(hello);
  assert.equal(reply.headers.get('access-control-allow-origin'), ORIGIN);
  assert.deepEqual((await reply.text()).trim().split('\n').map((line) => JSON.parse(line).type), ['text', 'done']);
  assert.equal((await post(hello, { Origin: 'https://evil.test' })).status, 403);
  assert.equal((await fetch(`${url}/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 403);
  assert.equal((await fetch(`${url}/chat`, { method: 'OPTIONS', headers: { Origin: ORIGIN } })).status, 204);
  assert.equal(await (await fetch(`${url}/healthz`)).text(), 'ok');
  const apps = await start(t, { allowApps: true });
  assert.equal((await fetch(`${apps.url}/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(hello) })).status, 200);
  assert.equal((await apps.post(hello, { Origin: 'https://evil.test' })).status, 403);
});

test('rejects malformed, forged and oversized conversations', async (t) => {
  const { post } = await start(t);
  for (const body of ['nope', {}, { messages: [] }, { messages: [{ role: 'system', content: 'x' }] },
    { messages: [{ role: 'user', content: 'x'.repeat(1001) }] }, { messages: [{ role: 'user', content: 'a' }, { role: 'user', content: 'b' }, { role: 'user', content: 'c' }] },
    { messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }] }]) assert.equal((await post(body)).status, 400, JSON.stringify(body).slice(0, 80));
  assert.equal((await post(hello, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post('x'.repeat(70_000)).catch(() => ({ status: 413 }))).status, 413);
});

test('limits questions per visitor and per day, and ignores forged addresses', async (t) => {
  const direct = await start(t, { perClient: 1 });
  assert.equal((await direct.post(hello, { 'X-Forwarded-For': '1.1.1.1' })).status, 200);
  assert.equal((await direct.post(hello, { 'X-Forwarded-For': '2.2.2.2' })).status, 429);
  const proxied = await start(t, { perClient: 1, proxies: 1 });
  assert.equal((await proxied.post(hello, { 'X-Forwarded-For': '9.9.9.9, 1.1.1.1' })).status, 200);
  assert.equal((await proxied.post(hello, { 'X-Forwarded-For': '8.8.8.8, 1.1.1.1' })).status, 429);
  assert.equal((await proxied.post(hello, { 'X-Forwarded-For': '2.2.2.2' })).status, 200);
  const capped = await start(t, { perDay: 1 });
  await capped.post(hello);
  assert.equal((await capped.post(hello)).status, 503);
});

test('hides upstream errors from visitors and never logs the question', async (t) => {
  const { post, logs } = await start(t, { async *answer() { throw Object.assign(new Error('quota reached for: geheime Frage'), { status: 429 }); } });
  const text = await (await post({ messages: [{ role: 'user', content: 'geheime Frage' }] })).text();
  assert.match(text, /"type":"error"/);
  assert.doesNotMatch(text, /quota/);
  assert.deepEqual([logs[0]!.code, logs[0]!.status], ['gateway', 429]);
  assert.doesNotMatch(JSON.stringify(logs), /geheime/);
});

test('stops the model when the visitor leaves', async (t) => {
  let stopped!: () => void;
  const aborted = new Promise<void>((resolve) => { stopped = resolve; });
  const { url } = await start(t, { async *answer(_messages, signal) { signal.addEventListener('abort', stopped); yield { type: 'status', text: 'x' }; await aborted; } });
  const request = httpRequest(`${url}/chat`, { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' } });
  request.on('error', () => undefined);
  request.on('response', (response) => response.once('data', () => request.destroy()));
  request.end(JSON.stringify(hello));
  await aborted;
});

const stream = (chunks: unknown[], finish: string | null) => (async function* () {
  for (const delta of chunks) yield { choices: [{ delta }] };
  if (finish) yield { choices: [{ delta: {}, finish_reason: finish }] };
})();
let finish: string | null = 'stop';
function fakeClient(...rounds: unknown[][]) {
  const seen: { messages: { role: string; content: unknown }[]; tool_choice: string }[] = [];
  const client = { chat: { completions: { create: async (body: never) => { seen.push(structuredClone(body)); return stream(rounds[Math.min(seen.length, rounds.length) - 1]!, finish); } } } };
  return { client: client as never, seen };
}
const collect = async (events: AsyncIterable<ChatEvent>) => { const all: ChatEvent[] = []; for await (const event of events) all.push(event); return all; };
const history: ChatMessage[] = [{ role: 'user', content: 'Was ist HWN 1?' }];
const call = [{ content: 'Moment' }, { tool_calls: [{ index: 0, id: 'a', function: { name: 'get_station', arguments: '{"num' } }] }, { tool_calls: [{ index: 0, function: { arguments: 'ber":1}' } }] }];

test('runs tools, feeds the result back and drops text from before the call', async () => {
  const { client, seen } = fakeClient(call, [{ content: 'root = ' }, { content: 'Answer([])' }]);
  const events = await collect(chat(client, 'model', history, new AbortController().signal));
  assert.deepEqual(events.map((event) => event.type), ['text', 'reset', 'status', 'text', 'text', 'done']);
  const result = seen[1]!.messages.at(-1)!;
  assert.equal(result.role, 'tool');
  assert.equal(JSON.parse(result.content as string).number, 1);
});

test('stops asking for tools in the last round', async () => {
  const { client, seen } = fakeClient(call.slice(1));
  await assert.rejects(collect(chat(client, 'model', history, new AbortController().signal)));
  assert.deepEqual(seen.map((body) => body.tool_choice), [...Array(6).fill('auto'), 'none']);
});

test('treats cut-off answers as failures', async (t) => {
  t.after(() => { finish = 'stop'; });
  for (const reason of ['length', 'content_filter', null]) {
    finish = reason;
    const { client } = fakeClient([{ content: 'root = Answer([])' }]);
    await assert.rejects(collect(chat(client, 'model', history, new AbortController().signal)), { code: 'incomplete' });
  }
});

test('passes the station the visitor came from to the model', async (t) => {
  const { client, seen } = fakeClient([{ content: 'root = Answer([])' }]);
  const { post } = await start(t, { answer: (messages, signal, stamp) => chat(client, 'model', messages, signal, stamp) });
  await (await post({ ...hello, stamp: 46 })).text();
  assert.match(String(seen[0]!.messages[0]!.content), /article about station 46\b/);
  assert.equal((await post({ ...hello, stamp: 'x' })).status, 400);
});

test('removes visitors from memory after the window', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1_000_000 });
  const limit = createVisitorLimit(1);
  assert.ok(limit.admit('1.1.1.1') && !limit.admit('1.1.1.1'));
  t.mock.timers.tick(9 * 60_000);
  limit.forget();
  assert.equal(limit.size(), 1);
  t.mock.timers.tick(60_000);
  limit.forget();
  assert.equal(limit.size(), 0);
});

test('runs the clean-up every minute until the service stops', async (t) => {
  const timer = t.mock.method(globalThis, 'setInterval');
  await start(t);
  assert.ok(timer.mock.calls.some((entry) => entry.arguments[1] === 60_000));
});

test('the browser client reads split lines and reports a broken stream', async (t) => {
  const original = globalThis.fetch;
  t.after(() => { globalThis.fetch = original; });
  const reply = (...parts: string[]) => { globalThis.fetch = async () => new Response(new ReadableStream({ start(controller) { const bytes = new TextEncoder(); for (const part of parts) controller.enqueue(bytes.encode(part)); controller.close(); } })); };
  const read = () => collect(ask('http://x', [], new AbortController().signal));
  reply('{"type":"te', 'xt","text":"ä"}\n{"type":"done"}\n');
  assert.deepEqual(await read(), [{ type: 'text', text: 'ä' }, { type: 'done' }]);
  reply('{"type":"text","text":"a"}\n');
  assert.equal((await read()).at(-1)!.type, 'error');
});

test('only finished answers go back to the model', () => {
  const turn = (id: number, state: Turn['state'], answer = 'a'): Turn => ({ id, question: `q${id}`, answer, status: '', state });
  assert.deepEqual(buildMessages([turn(1, 'done'), turn(2, 'failed'), turn(3, 'stopped')], 'neu').map((message) => message.content), ['q1', 'a', 'neu']);
  const long = buildMessages(Array.from({ length: 9 }, (_, id) => turn(id, 'done', 'x'.repeat(6000))), 'neu');
  assert.ok(long.length % 2 === 1 && long.length < 9);
});

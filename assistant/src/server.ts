import OpenAI from 'openai';
import { createApp } from './app';
import { chat } from './chat';

const { THESYS_API_KEY, OPENUI_MODEL } = process.env;
if (!THESYS_API_KEY || !OPENUI_MODEL) {
  console.error('Set THESYS_API_KEY and OPENUI_MODEL (see .env.example).');
  process.exit(1);
}
const count = (name: string, fallback: number) => {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isInteger(value) || value < 0) throw new Error(`${name} must be a whole number`);
  return value;
};
const client = new OpenAI({ apiKey: THESYS_API_KEY, baseURL: 'https://api.thesys.dev/v1', maxRetries: 1 });
const port = count('PORT', 8787);
const server = createApp({
  origins: (process.env.ALLOWED_ORIGINS ?? 'https://www.harzer-wander-buddy.de').split(',').map((origin) => origin.trim()),
  allowApps: process.env.ALLOW_APPS === 'true',
  proxies: count('TRUSTED_PROXIES', 0),
  perClient: count('QUESTIONS_PER_10_MINUTES', 15),
  perDay: count('QUESTIONS_PER_DAY', 500),
  answer: (messages, signal, stamp) => chat(client, OPENUI_MODEL, messages, signal, stamp),
}).listen(port, () => console.log(JSON.stringify({ event: 'listening', port, model: OPENUI_MODEL })));
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => server.close(() => process.exit(0)));

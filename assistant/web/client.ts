import type { ChatEvent, ChatMessage } from '../src/chat';

export interface Turn { id: number; question: string; answer: string; status: string; state: 'busy' | 'done' | 'stopped' | 'failed'; error?: string }

const OFFLINE = 'Der Assistent ist gerade nicht erreichbar. Prüfe deine Verbindung und versuch es noch einmal.';

/** Only complete question and answer pairs go back to the model, newest first until the limit. */
export function buildMessages(turns: Turn[], question: string): ChatMessage[] {
  const messages: ChatMessage[] = [{ role: 'user', content: question }];
  let size = question.length;
  for (const turn of turns.filter((item) => item.state === 'done' && item.answer.length <= 12000).slice(-6).reverse()) {
    size += turn.question.length + turn.answer.length;
    if (size > 24000) break;
    messages.unshift({ role: 'user', content: turn.question }, { role: 'assistant', content: turn.answer });
  }
  return messages;
}

/** Reads the service's NDJSON reply. Always ends with `done` or `error`, or throws when aborted. */
export async function* ask(url: string, messages: ChatMessage[], signal: AbortSignal, stamp?: number): AsyncGenerator<ChatEvent> {
  let response: Response;
  try {
    response = await fetch(`${url}/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages, stamp }), signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
  } catch (error) {
    if (signal.aborted) throw error;
    yield { type: 'error', text: OFFLINE };
    return;
  }
  if (!response.ok || !response.body) {
    const reply = await response.json().catch(() => null) as { error?: string } | null;
    yield { type: 'error', text: reply?.error ?? OFFLINE };
    return;
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  let ended = false;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += value ?? '';
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        if (!line) continue;
        const event = JSON.parse(line) as ChatEvent;
        yield event;
        ended ||= event.type === 'done' || event.type === 'error';
      }
      if (done) break;
    }
  } catch (error) {
    if (signal.aborted) throw error;
  } finally {
    if (!ended) reader.cancel().catch(() => undefined);
  }
  if (!ended) yield { type: 'error', text: 'Die Antwort wurde unterbrochen. Versuch es noch einmal.' };
}

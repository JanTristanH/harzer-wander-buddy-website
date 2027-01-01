import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { BuiltinActionType, Renderer } from '@openuidev/react-lang';
import { library } from '../src/library';
import { getStamp } from '../src/stamps';
import { ask, buildMessages, type Turn } from './client';
import './assistant.css';

function suggestions(number?: number): string[] {
  return number
    ? [`Wie komme ich zu HWN ${number} und wo parke ich?`, `Welche Stempel liegen in der Nähe von HWN ${number}?`, `Eignet sich HWN ${number} für Kinder?`]
    : ['Kurzer Ausflug mit Kindern und einem Wasserfall', 'Ich habe 12 Stempel. Was fehlt mir zum nächsten Abzeichen?', 'Welche Stempel liegen nah beieinander bei Schierke?', 'Was packe ich für eine Herbstwanderung ein?'];
}

function Answer({ turn, onAsk }: { turn: Turn; onAsk: (question: string) => void }) {
  const [empty, setEmpty] = useState(false);
  const busy = turn.state === 'busy';
  return (
    <>
      {turn.answer && !(empty && !busy) && (
        <Renderer
          response={turn.answer}
          library={library}
          isStreaming={busy}
          onParseResult={(result) => setEmpty(!result?.root)}
          onAction={(event) => { if (event.type === BuiltinActionType.ContinueConversation) onAsk(event.humanFriendlyMessage); }}
        />
      )}
      {/* A model can answer in prose instead of components. Show that as plain text. */}
      {turn.answer && empty && !busy && <p className="wa-plain">{turn.answer}</p>}
      {busy && (!turn.answer || empty) && <p className="wa-status">{turn.status}</p>}
      {turn.state === 'stopped' && <p className="wa-notice">Du hast die Antwort angehalten.</p>}
      {turn.error && (
        <div>
          <p className="wa-notice is-warning">{turn.error}</p>
          <ul className="chips"><li><button className="chip" type="button" onClick={() => onAsk(turn.question)}>Noch einmal versuchen</button></li></ul>
        </div>
      )}
    </>
  );
}

function Assistant({ url }: { url: string }) {
  const stamp = getStamp(new URLSearchParams(location.search).get('stempel'));
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const request = useRef<AbortController | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const last = useRef<HTMLElement>(null);
  const nextId = useRef(1);
  const busy = turns.at(-1)?.state === 'busy';

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => { last.current?.scrollIntoView({ block: 'start' }); }, [turns.length]);

  async function send(question: string) {
    const text = question.trim().slice(0, 1000);
    if (!text || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const id = nextId.current++;
    const change = (update: (turn: Turn) => Partial<Turn>) => setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...update(turn) } : turn)));
    const messages = buildMessages(turns, text);
    setDraft('');
    setAnnouncement('Der Assistent antwortet.');
    setTurns((all) => [...all.filter((turn) => turn.state !== 'failed'), { id, question: text, answer: '', status: 'Ich denke nach …', state: 'busy' }]);
    try {
      for await (const event of ask(url, messages, controller.signal, stamp?.number)) {
        if (event.type === 'text') change((turn) => ({ answer: turn.answer + event.text }));
        else if (event.type === 'reset') change(() => ({ answer: '' }));
        else if (event.type === 'status') change(() => ({ status: event.text }));
        else if (event.type === 'error') { change(() => ({ state: 'failed', answer: '', error: event.text })); setAnnouncement(event.text); }
        else { change(() => ({ state: 'done' })); setAnnouncement('Die Antwort ist da.'); }
      }
    } catch {
      change(() => ({ state: 'stopped' }));
      setAnnouncement('Antwort angehalten.');
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  const submit = (event: FormEvent) => { event.preventDefault(); void send(draft); };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(draft); }
  };
  const restart = () => { request.current?.abort(); request.current = null; setTurns([]); setAnnouncement('Neue Unterhaltung.'); field.current?.focus(); };

  return (
    <div className="wa">
      {turns.length === 0 && (
        <section className="wa-start">
          <h2>{stamp ? `Was möchtest du über HWN ${stamp.number} ${stamp.name} wissen?` : 'Was hast du vor?'}</h2>
          <ul className="chips">{suggestions(stamp?.number).map((text) => <li key={text}><button className="chip" type="button" onClick={() => void send(text)}>{text}</button></li>)}</ul>
        </section>
      )}
      {turns.map((turn, index) => (
        <section className="wa-turn" key={turn.id} ref={index === turns.length - 1 ? last : undefined} aria-label={`Frage ${index + 1}`}>
          <p className="wa-question"><span className="sr-only">Du: </span>{turn.question}</p>
          <Answer turn={turn} onAsk={(question) => void send(question)} />
        </section>
      ))}
      <p className="sr-only" role="status">{announcement}</p>
      <form className="wa-form" onSubmit={submit}>
        <div className="wa-field">
          <label className="sr-only" htmlFor="wa-question">Deine Frage</label>
          <textarea id="wa-question" ref={field} rows={1} maxLength={1000} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} placeholder="Was möchtest du wissen?" />
          {busy
            ? <button className="app-btn app-btn-quiet" type="button" onClick={() => request.current?.abort()}>Anhalten</button>
            : <button className="app-btn" type="submit" disabled={!draft.trim()}>Fragen</button>}
        </div>
      </form>
      <p className="wa-foot">
          <span>Antworten stammen von einer KI und können falsch sein.</span>
          {turns.length > 0 && <button type="button" onClick={restart}>Neue Unterhaltung</button>}
      </p>
    </div>
  );
}

const element = document.getElementById('wander-assistent');
if (element?.dataset.url) createRoot(element).render(<Assistant url={element.dataset.url} />);

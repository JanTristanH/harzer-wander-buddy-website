import { createLibrary, defineComponent, useIsStreaming, useTriggerAction } from '@openuidev/react-lang';
import { z } from 'zod';
import { BADGES, distanceKm, formatKm, getSpecial, getStamp, type Stamp } from './stamps';

export { promptOptions } from './prompt-options';

const APP_MAP = 'https://app.harzer-wander-buddy.de/app/rnweb/map?stampId=';
const unique = <T,>(items: (T | undefined)[]) => [...new Set(items)].filter((item): item is T => item !== undefined);

const Text = defineComponent({
  name: 'Text',
  description: 'One short paragraph of plain German text. No Markdown, no links.',
  props: z.object({ text: z.string() }),
  component: ({ props }) => <p>{props.text}</p>,
});

const StampCard = defineComponent({
  name: 'StampCard',
  description: 'One regular station. Name, photo and link are filled in from its number, so do not repeat them.',
  props: z.object({
    number: z.number().describe('Station number, an integer from 1 to 222 that a tool returned'),
    reason: z.string().describe('Why it fits this visitor, one or two sentences'),
  }),
  component: ({ props }) => {
    const stamp = getStamp(props.number);
    if (!stamp) return null;
    return (
      <li className="wa-card">
        <img src={`/${stamp.image}`} alt="" loading="lazy" />
        <div>
          <span className="stamp-mark" aria-hidden="true"><small>HWN</small>{stamp.number}</span>
          <h3><a href={stamp.url}><span className="sr-only">HWN {stamp.number}: </span>{stamp.name}</a></h3>
          <p>{props.reason}</p>
        </div>
      </li>
    );
  },
});

const StampList = defineComponent({
  name: 'StampList',
  description: 'The recommended stations, best match first.',
  props: z.object({ stamps: z.array(StampCard.ref) }),
  component: ({ props, renderNode }) => <ul className="wa-cards">{renderNode(props.stamps)}</ul>,
});

function Sketch({ stamps, title }: { stamps: Stamp[]; title: string }) {
  const WIDTH = 640;
  const HEIGHT = 300;
  const PAD = 48;
  const xs = stamps.map((stamp) => stamp.lon * Math.cos((51.75 * Math.PI) / 180));
  const ys = stamps.map((stamp) => -stamp.lat);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const [spanX, spanY] = [Math.max(...xs) - minX, Math.max(...ys) - minY];
  const scale = Math.min((WIDTH - 2 * PAD) / (spanX || 1e-6), (HEIGHT - 2 * PAD) / (spanY || 1e-6), 20000);
  const points = stamps.map((stamp, index) => ({
    stamp,
    x: (WIDTH - spanX * scale) / 2 + (xs[index]! - minX) * scale,
    y: (HEIGHT - spanY * scale) / 2 + (ys[index]! - minY) * scale,
  }));
  return (
    <figure className="wa-map">
      <figcaption>{title}</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        <polyline points={points.map((point) => `${point.x},${point.y}`).join(' ')} />
        {points.map(({ stamp, x, y }) => (
          <g key={stamp.number} transform={`translate(${x} ${y})`}><circle r="23" /><text dy="6">{stamp.number}</text></g>
        ))}
        <path className="wa-north" d={`M${WIDTH - 24} 40V14m-6 8 6-8 6 8`} />
      </svg>
      <ol>
        {stamps.slice(1).map((stamp, index) => {
          const from = stamps[index]!;
          return <li key={stamp.number}>HWN {from.number} bis HWN {stamp.number}: {formatKm(distanceKm(from, stamp))}</li>;
        })}
      </ol>
      <p>Norden ist oben. Entfernungen sind Luftlinie, der Weg zu Fuß ist länger.</p>
    </figure>
  );
}

const StampMap = defineComponent({
  name: 'StampMap',
  description: 'Sketch of where two to six stations lie in relation to each other, with straight-line distances between neighbours in the list. It is not a hiking route.',
  props: z.object({
    numbers: z.array(z.number()).describe('Station numbers in a sensible visiting order'),
    title: z.string().describe('Short title'),
  }),
  component: ({ props }) => {
    const streaming = useIsStreaming();
    const stamps = unique((props.numbers ?? []).map(getStamp)).slice(0, 6);
    if (streaming && !props.title) return null;
    return stamps.length < 2 ? null : <Sketch stamps={stamps} title={props.title} />;
  },
});

const SpecialStamps = defineComponent({
  name: 'SpecialStamps',
  description: 'Special stamps (Sonderstempel), which are not part of the 222 regular stations.',
  props: z.object({ keys: z.array(z.string()).describe('Keys returned by search_special_stamps') }),
  component: ({ props }) => {
    const items = unique((props.keys ?? []).map(getSpecial)).slice(0, 12);
    if (!items.length) return null;
    return (
      <ul className="wa-rows">
        {items.map((item) => (
          <li key={item.key}>
            <span><strong>{item.number ? `${item.number} ` : ''}{item.name}</strong>{item.group}</span>
            {item.id ? <a href={APP_MAP + item.id}>Auf Karte<span className="sr-only">: {item.name}</span></a> : <small>Kein bestätigter Standort</small>}
          </li>
        ))}
      </ul>
    );
  },
});

const Fact = defineComponent({
  name: 'Fact',
  description: 'One labelled value, e.g. Fact("Start", "Parkplatz Grenzmuseum Sorge").',
  props: z.object({ label: z.string(), value: z.string() }),
  component: ({ props }) => <div><dt>{props.label}</dt><dd>{props.value}</dd></div>,
});

const Facts = defineComponent({
  name: 'Facts',
  description: 'Key facts about one station or topic, such as start, length, walking time and difficulty. Leave out what the tools do not say.',
  props: z.object({ title: z.string(), facts: z.array(Fact.ref) }),
  component: ({ props, renderNode }) => <section className="wa-box"><h3>{props.title}</h3><dl>{renderNode(props.facts)}</dl></section>,
});

const Checklist = defineComponent({
  name: 'Checklist',
  description: 'Things to pack or to do before the hike, up to eight short items the visitor can tick off.',
  props: z.object({ title: z.string(), items: z.array(z.string()) }),
  component: ({ props }) => (
    <section className="wa-box">
      <h3>{props.title}</h3>
      <ul className="wa-checks">{(props.items ?? []).map((item, index) => <li key={index}><label><input type="checkbox" /><span>{item}</span></label></li>)}</ul>
    </section>
  ),
});

const Notice = defineComponent({
  name: 'Notice',
  description: 'A hint the visitor must not miss. Use "warning" for closures, danger or missing information, "info" otherwise.',
  props: z.object({ text: z.string(), tone: z.enum(['info', 'warning']) }),
  component: ({ props }) => <p className={`wa-notice${props.tone === 'warning' ? ' is-warning' : ''}`}>{props.tone === 'warning' && <strong>Achtung: </strong>}{props.text}</p>,
});

const BadgeProgress = defineComponent({
  name: 'BadgeProgress',
  description: 'Progress to the next badge. Use it when the visitor says how many different regular stamps they have. The next badge is worked out from the count.',
  props: z.object({ count: z.number().describe('Number of different regular stamps, 0 to 222') }),
  component: ({ props }) => {
    const count = Math.max(0, Math.min(222, Math.floor(Number(props.count) || 0)));
    const next = BADGES.find((badge) => badge.stamps > count);
    const reached = BADGES.filter((badge) => badge.stamps <= count).at(-1);
    const goal = next?.stamps ?? 222;
    return (
      <section className="wa-box">
        <h3>{next ? `Noch ${goal - count} Stempel bis ${next.name}` : 'Alle 222 Stempel gesammelt'}</h3>
        <progress value={count} max={goal} aria-label={`${count} von ${goal} Stempeln`} />
        <p>{count} von {goal} Stempeln{reached ? `. Erreicht: ${reached.name}` : ''}. <a href="/badges">Alle Abzeichen</a></p>
      </section>
    );
  },
});

const PAGES = {
  overview: ['/overview', 'Karte und Tabelle aller 222 Stempelstellen'],
  special: ['/sonderstempel', 'Liste der Sonderstempel'],
  badges: ['/badges', 'Leistungsabzeichen'],
  beginners: ['/harzer-wandernadel-anfaenger/', 'Ratgeber für Anfänger'],
  planner: ['https://app.harzer-wander-buddy.de/app/rnweb/onboarding', 'Rundweg in der Web-App planen'],
} as const;

const PageLink = defineComponent({
  name: 'PageLink',
  description: 'Button to a page of this website. "planner" suggests real circular hikes with route, walking time and elevation; use it when the visitor wants a route.',
  props: z.object({ page: z.enum(['overview', 'special', 'badges', 'beginners', 'planner']) }),
  component: ({ props }) => {
    const page = PAGES[props.page];
    return page ? <p><a className="app-btn app-btn-quiet" href={page[0]}>{page[1]}</a></p> : null;
  },
});

const Choices = defineComponent({
  name: 'Choices',
  description: 'Buttons that send the chosen text as the next question. Also use it to ask back when something important is missing.',
  props: z.object({ question: z.string(), options: z.array(z.string()) }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    return (
      <div className="wa-choices">
        <p>{props.question}</p>
        <ul className="chips">{(props.options ?? []).slice(0, 4).map((option, index) => (
          <li key={index}><button className="chip" type="button" disabled={streaming} onClick={() => trigger(option)}>{option}</button></li>
        ))}</ul>
      </div>
    );
  },
});

const Answer = defineComponent({
  name: 'Answer',
  description: 'Root container of every answer.',
  props: z.object({
    children: z.array(z.union([Text.ref, StampList.ref, StampMap.ref, SpecialStamps.ref, Facts.ref, Checklist.ref, Notice.ref, BadgeProgress.ref, PageLink.ref, Choices.ref])),
  }),
  component: ({ props, renderNode }) => <div className="wa-answer">{renderNode(props.children)}</div>,
});

export const library = createLibrary({
  id: 'harzer-wander-assistent',
  root: 'Answer',
  components: [Answer, Text, StampList, StampCard, StampMap, SpecialStamps, Facts, Fact, Checklist, Notice, BadgeProgress, PageLink, Choices],
});

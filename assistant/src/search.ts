/** Search over the website's articles. Everything the assistant may state as a fact comes from here. */
import catalogue from '../generated/catalogue.json';
import { distanceKm } from './stamps';

type Entry = (typeof catalogue.stamps)[number];

export const fold = (text: string) => text.toLowerCase().replace(/ß/g, 'ss').replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const STOP = new Set(fold('der die das den dem des ein eine einen einem einer und oder mit ohne für von vom zu zum zur im in am an auf bei ab ist sind ich wir mein meine gibt es was wo wie welche welcher harz harzer wandernadel stempel stempelstelle stempelstellen hwn wandern wanderung tour stunde stunden').split(' '));
const words = (text: string) => [...new Set(fold(text).split(' ').filter((word) => word.length > 1 && !STOP.has(word)))];
// A rough stem so that "Kinder" finds "Kindern" and "Burgen" finds "Burg".
const stem = (word: string) => (word.length > 5 ? word.replace(/(ern|en|er|es|e|n|s)$/, '') : word);

const index = catalogue.stamps.map((stamp) => ({
  stamp,
  name: ` ${fold(stamp.name)} `,
  description: ` ${fold(stamp.description)} `,
  text: ` ${fold(stamp.text)} `,
}));

const count = (text: string, part: string) => text.split(part).length - 1;

function snippet(stamp: Entry, stems: string[]): string {
  const sentences = stamp.text.split(/(?<=[.!?])\s+|\n+/).filter((sentence) => sentence.length > 25);
  return sentences.map((sentence, order) => ({ sentence, order, hits: stems.filter((part) => ` ${fold(sentence)}`.includes(` ${part}`)).length }))
    .filter((item) => item.hits).sort((a, b) => b.hits - a.hits || a.order - b.order).slice(0, 3)
    .sort((a, b) => a.order - b.order).map((item) => item.sentence.slice(0, 320)).join(' … ');
}

const round = (km: number) => Math.round(km * 10) / 10;

export function searchStamps(input: { query?: string; near_number?: number; max_km?: number; limit?: number }) {
  const stems = words(input.query ?? '').map(stem);
  const origin = input.near_number ? catalogue.stamps.find((stamp) => stamp.number === input.near_number) : undefined;
  if (input.near_number && !origin) return { error: 'near_number must be a station from 1 to 222' };
  if (!stems.length && !origin) return { error: 'Pass a query with a place or topic, or near_number' };
  const weight = stems.map((part) => Math.log(1 + 222 / (1 + index.filter((item) => item.text.includes(` ${part}`)).length)));
  const limit = Math.max(1, Math.min(10, input.limit ?? 6));
  const hits = index.map((item) => {
    const score = stems.reduce((sum, part, i) => sum + weight[i]! * (
      (item.name.includes(` ${part}`) ? 6 : 0) + (item.description.includes(` ${part}`) ? 3 : 0) + Math.min(4, count(item.text, ` ${part}`))), 0);
    return { stamp: item.stamp, score, km: origin ? distanceKm(origin, item.stamp) : undefined };
  }).filter((hit) => (!stems.length || hit.score > 0) && hit.stamp !== origin && (hit.km === undefined || hit.km <= (input.max_km ?? 15)))
    .sort((a, b) => (stems.length ? b.score - a.score : 0) || (a.km ?? 0) - (b.km ?? 0) || a.stamp.number - b.stamp.number);
  return {
    total: hits.length,
    stations: hits.slice(0, limit).map(({ stamp, km }) => ({
      number: stamp.number, name: stamp.name, summary: stamp.description,
      ...(stems.length ? { matching_text: snippet(stamp, stems) } : {}),
      ...(km === undefined ? {} : { straight_line_km: round(km) }),
    })),
  };
}

export function getStation(number: number) {
  const stamp = catalogue.stamps.find((entry) => entry.number === number);
  if (!stamp) return { error: 'Station numbers run from 1 to 222' };
  return {
    number, name: stamp.name, article_updated: stamp.updated, article: stamp.text.slice(0, 7000),
    nearest: catalogue.stamps.filter((entry) => entry !== stamp).map((entry) => ({ number: entry.number, name: entry.name, straight_line_km: round(distanceKm(stamp, entry)) }))
      .sort((a, b) => a.straight_line_km - b.straight_line_km).slice(0, 6),
  };
}

export function searchSpecials(query: string) {
  const parts = words(query).map(stem);
  const hits = catalogue.specials.filter((stamp) => parts.every((part) => fold(`${stamp.key} ${stamp.name} ${stamp.group}`).includes(part)));
  return { total: hits.length, groups: [...new Set(catalogue.specials.map((stamp) => stamp.group))], special_stamps: hits.slice(0, 12).map(({ key, name, group, onMap }) => ({ key, name, group, location_confirmed: onMap })) };
}

export const getGuide = (topic: string) => {
  const guides: Record<string, string> = catalogue.guides;
  return Object.hasOwn(guides, topic) ? { topic, text: guides[topic] } : { error: `topic must be one of ${Object.keys(guides).join(', ')}` };
};

#!/usr/bin/env node
/**
 * Build the assistant's data from the website's own articles:
 *   generated/catalogue.json  server: full texts for the search tools
 *   generated/stamps.json     browser: what a card needs (name, link, photo, position)
 * The model only ever names stamp numbers; links, photos and distances come from here.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const root = path.resolve(import.meta.dirname, '../..');
const out = path.resolve(import.meta.dirname, '../generated');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function split(file) {
  const [, front, body] = read(file).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? [];
  if (!front) throw new Error(`No front matter: ${file}`);
  return { data: parse(front), body };
}

const plain = (markdown) => markdown
  .replace(/<script[\s\S]*?<\/script>/g, '').replace(/\{[%{:][\s\S]*?[%}]?\}/g, '').replace(/<[^>]+>/g, '')
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]{1,3}/g, '').replace(/^\|[-:| ]+\|$/gm, '')
  .replace(/^#+\s*/gm, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

const names = new Map([...read('_pages/overview.md').matchAll(/^\| HWN (\d+) \| \[(.+?)\]\((\/[^)]+\/)\)/gm)]
  .map(([, number, name, url]) => [Number(number), { name, url }]));

const stamps = fs.readdirSync(path.join(root, '_posts/stampboxes')).filter((file) => file.endsWith('.md')).sort().map((file) => {
  const number = Number(file.match(/stempelstelle-(\d{3})-/)?.[1]);
  const { data, body } = split(`_posts/stampboxes/${file}`);
  const entry = names.get(number);
  const position = body.match(/geo:(-?[\d.]+),(-?[\d.]+)/);
  if (!entry || !position) throw new Error(`Missing name or position: ${file}`);
  const url = data.permalink ?? `/${file.replace(/^\d{4}-\d\d-\d\d-/, '').replace(/\.md$/, '')}/`;
  if (entry.url !== url) throw new Error(`Overview link and article differ: ${entry.url} / ${url}`);
  // Sources and navigation links help readers, not the search.
  const text = plain(body.split(/^## (?:Quellen|Navigation zum|Anfahrt$)/m)[0]);
  return { number, ...entry, image: data.image, description: data.description ?? '', updated: String(data.last_modified_at ?? '').slice(0, 10) || null, lat: Number(position[1]), lon: Number(position[2]), text };
}).sort((a, b) => a.number - b.number);

if (stamps.length !== 222 || stamps.some((stamp, index) => stamp.number !== index + 1)) throw new Error('Expected stamps 1 to 222');

const groups = new Map(parse(read('_data/special_stamp_page.yml')).groups.map((group) => [group.key, group.title]));
const specials = JSON.parse(read('_data/special_stamps.json')).stamps.map((stamp, index) => ({
  key: stamp.number ?? `S${index + 1}`, id: stamp.id, number: stamp.number ?? null, name: stamp.name,
  group: groups.get(stamp.group) ?? stamp.group, onMap: stamp.status === 'map',
}));
if (new Set(specials.map((stamp) => stamp.key)).size !== specials.length) throw new Error('Special stamp keys must be unique');

const guides = Object.fromEntries(Object.entries({
  badges: '_pages/badges.md', beginners: '_posts/2026-10-28-harzer-wandernadel-anfaenger.md',
  short_tour: '_posts/2026-10-28-harzer-wandernadel-zwei-stunden.md', children: '_posts/2026-10-28-harzer-wandernadel-mit-kindern.md',
}).map(([key, file]) => [key, plain(split(file).body)]));

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'catalogue.json'), JSON.stringify({ stamps, specials, guides }));
fs.writeFileSync(path.join(out, 'stamps.json'), JSON.stringify({
  stamps: stamps.map(({ number, name, url, image, lat, lon }) => [number, name, url, image, lat, lon]),
  specials: specials.map(({ key, id, number, name, group, onMap }) => [key, name, group, onMap ? id : null, number]),
}));
console.log(`Catalogue: ${stamps.length} stamps, ${specials.length} special stamps, ${Object.keys(guides).length} guides`);

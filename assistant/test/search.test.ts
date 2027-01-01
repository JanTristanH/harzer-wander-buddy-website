import assert from 'node:assert/strict';
import test from 'node:test';
import { createParser } from '@openuidev/lang-core';
import catalogue from '../generated/catalogue.json' with { type: 'json' };
import { library } from '../src/library';
import { promptOptions } from '../src/prompt-options';
import { fold, getGuide, getStation, searchSpecials, searchStamps } from '../src/search';
import { BADGES } from '../src/stamps';
import { runTool } from '../src/chat';

const numbers = (query: string) => {
  const result = searchStamps({ query, limit: 10 });
  return 'stations' in result ? result.stations!.map((station) => station.number) : [];
};

test('articles are clean text with a position in the Harz', () => {
  for (const stamp of catalogue.stamps) {
    assert.ok(stamp.text.length > 300, `HWN ${stamp.number} has no text`);
    assert.doesNotMatch(stamp.text, /\]\(|<\/|\{%|\{:/, `HWN ${stamp.number} keeps markup`);
    assert.ok(stamp.lat > 51.3 && stamp.lat < 52.2 && stamp.lon > 10 && stamp.lon < 11.8, `HWN ${stamp.number}`);
  }
});

test('search handles umlauts, word forms and nearby stations', () => {
  assert.equal(fold('Köthener Hütte'), fold('Koethener Huette'));
  assert.ok(numbers('Wurmberg').length);
  assert.ok(numbers('Teufelsmauer').length);
  assert.deepEqual(numbers('Xyzzyplugh'), []);
  const near = searchStamps({ near_number: 46, max_km: 8 });
  assert.ok('stations' in near && near.stations!.length);
  assert.ok(near.stations!.every((station) => station.number !== 46 && station.straight_line_km! <= 8));
});

test('tools answer bad input with an error instead of throwing', () => {
  for (const [name, args] of [['search_stamps', '{}'], ['get_station', '{"number":223}'], ['get_station', 'nope'], ['constructor', '{}'], ['get_guide', '{"topic":"__proto__"}']] as const) {
    assert.ok((runTool(name, args) as { error?: string }).error, `${name} ${args}`);
  }
  assert.equal((getStation(1) as { nearest: unknown[] }).nearest.length, 6);
  assert.ok(searchSpecials('').groups.length > 1);
  assert.ok(!('error' in getGuide('badges')));
});

test('badge thresholds match the badge page', () => {
  const guide = catalogue.guides.badges;
  for (const badge of BADGES) assert.match(guide, new RegExp(`${badge.name}[\\s\\S]{0,160}\\b${badge.stamps}\\b|\\b${badge.stamps}\\b[\\s\\S]{0,160}${badge.name}`), badge.name);
});

test('the prompt examples parse with the library', () => {
  const parser = createParser(library.toJSONSchema());
  for (const example of promptOptions.examples!) {
    const result = parser.parse(example);
    assert.ok(result.root);
    assert.deepEqual(result.meta.errors ?? [], []);
  }
});

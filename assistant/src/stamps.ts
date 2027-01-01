import data from '../generated/stamps.json';

export interface Stamp { number: number; name: string; url: string; image: string; lat: number; lon: number }
export interface Special { key: string; name: string; group: string; id: string | null; number: string | null }

const stamps = new Map((data.stamps as [number, string, string, string, number, number][])
  .map(([number, name, url, image, lat, lon]) => [number, { number, name, url, image, lat, lon } satisfies Stamp]));
const specials = new Map((data.specials as [string, string, string, string | null, string | null][])
  .map(([key, name, group, id, number]) => [key, { key, name, group, id, number } satisfies Special]));

export const getStamp = (number: unknown): Stamp | undefined => stamps.get(Number(number));
export const getSpecial = (key: unknown): Special | undefined => specials.get(String(key));

export function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lon - a.lon) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

export const formatKm = (km: number) => `${km.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;

/** Regular badges that only depend on the number of different stamps (see _pages/badges.md). */
export const BADGES = [
  { name: 'Bronze', stamps: 8 }, { name: 'Silber', stamps: 16 }, { name: 'Gold', stamps: 24 },
  { name: 'Wanderkönig', stamps: 50 }, { name: 'Kaiserrucksack', stamps: 100 },
  { name: 'Kaiserschuh', stamps: 150 }, { name: 'Wanderkaiser', stamps: 222 },
];

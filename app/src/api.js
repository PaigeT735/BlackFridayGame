// Data layer. Map data is fetched straight from the browser so the site also
// works as a static page (GitHub Pages, Vercel). Store catalogue search needs
// the small Node server, so it only runs when that server is available.
import { SHOP_GROUPS, categoryOfTag } from './categories.js';

export const HAS_SERVER = import.meta.env.DEV || import.meta.env.VITE_USE_SERVER === 'true';

const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.atownsend.org.uk/api/interpreter',
];
const MAX_SHOPS = 150;

export function distanceKm(a, b) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const q = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(q), Math.sqrt(1 - q));
}

export function normalizeWebsite(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  let candidate = value.split(/[;,\s]/)[0].trim();
  if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  try {
    const url = new URL(candidate);
    return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}

export function buildOverpassQuery({ lat, lon, radius, kind }) {
  const tags = SHOP_GROUPS[kind];
  const shopTag = tags ? `[shop~"^(${tags.join('|')})$"]` : '[shop]';
  const around = `(around:${Math.round(radius)},${lat.toFixed(6)},${lon.toFixed(6)})`;
  const cafes = kind === 'cafe' ? `node[amenity="cafe"]${around};way[amenity="cafe"]${around};` : '';
  return `[out:json][timeout:20];(node${shopTag}${around};way${shopTag}${around};${cafes});out center tags;`;
}

export function parseOverpass(data, origin) {
  const seen = new Set();
  const shops = [];
  for (const e of data?.elements || []) {
    const tags = e.tags || {};
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const website = normalizeWebsite(tags.website || tags['contact:website'] || tags.url);
    if (!tags.name && !website) continue;
    const rawCategory = tags.shop || tags.amenity || 'shop';
    const category = categoryOfTag(rawCategory);
    const key = `${(tags.name || '').toLowerCase()}|${lat.toFixed(4)}|${lon.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
    shops.push({
      id: `osm-${e.type}-${e.id}`,
      name: tags.name || 'Unnamed shop',
      brand: tags.brand || '',
      category,
      lat,
      lon,
      address: [street, tags['addr:city']].filter(Boolean).join(', '),
      hours: tags.opening_hours || '',
      website,
      url: `https://www.openstreetmap.org/${e.type}/${e.id}`,
      km: origin ? distanceKm(origin, { lat, lon }) : null,
    });
  }
  shops.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  return shops.slice(0, MAX_SHOPS);
}

const cache = new Map();

export async function fetchNearbyShops({ lat, lon, radiusKm, kind }) {
  const key = `${lat.toFixed(4)},${lon.toFixed(4)},${radiusKm},${kind}`;
  if (cache.has(key)) return cache.get(key);
  const query = buildOverpassQuery({ lat, lon, radius: radiusKm * 1000, kind });
  let lastError;
  for (const endpoint of OVERPASS) {
    try {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(15000),
      });
      if (r.status === 429) throw new Error('The map data service is busy right now. Give it a few seconds and try again.');
      if (!r.ok) throw new Error(`The map data service returned an error (${r.status}).`);
      const shops = parseOverpass(await r.json(), { lat, lon });
      cache.set(key, shops);
      return shops;
    } catch (err) {
      lastError = err;
    }
  }
  const msg = lastError?.name === 'TimeoutError' || lastError?.name === 'TypeError'
    ? "Couldn't reach the map data service. Check your connection and try again."
    : lastError?.message;
  throw new Error(msg || 'Nearby shop data is unavailable right now.');
}

export async function geocodeIrish(text) {
  const raw = String(text || '').trim();
  if (raw.length < 3) throw new Error('Type at least 3 characters of an Eircode or address.');
  const q = /\bireland\b/i.test(raw) ? raw : `${raw}, Ireland`;
  const u = new URL('https://nominatim.openstreetmap.org/search');
  u.searchParams.set('q', q);
  u.searchParams.set('format', 'jsonv2');
  u.searchParams.set('limit', '1');
  u.searchParams.set('countrycodes', 'ie');
  let r;
  try {
    r = await fetch(u, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
  } catch {
    throw new Error("Couldn't reach the address lookup. Check your connection and try again.");
  }
  if (!r.ok) throw new Error('Address lookup is busy right now. Try again in a moment.');
  const rows = await r.json();
  if (!rows.length) throw new Error("We couldn't find that in Ireland. Try the full Eircode, like A65 F4E2, or add the street and town.");
  const label = String(rows[0].display_name || raw).split(',').slice(0, 3).join(',');
  return { lat: Number(rows[0].lat), lon: Number(rows[0].lon), label };
}

export async function searchCatalogues(query, shops) {
  if (!HAS_SERVER) return { products: [], statuses: [], skipped: true };
  const withSites = shops.filter((s) => s.website).slice(0, 40);
  if (!withSites.length) return { products: [], statuses: [] };
  const r = await fetch('/api/catalog-search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, shops: withSites }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Store catalogue search failed.');
  return { products: d.products || [], statuses: d.statuses || [] };
}

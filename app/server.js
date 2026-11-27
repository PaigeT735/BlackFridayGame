import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SHOP_GROUPS, categoryOfTag } from './src/categories.js';

if (fs.existsSync('.env') && process.loadEnvFile) process.loadEnvFile('.env');

const app = express();
const PORT = process.env.PORT || 8787;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

app.get('/api/shops', async (req, res) => {
  const lat = Number(req.query.lat), lon = Number(req.query.lon), radius = Math.min(Number(req.query.radius) || 3000, 10000);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
  const groups = SHOP_GROUPS;
  const kind = String(req.query.kind || 'all');
  const shops = groups[kind];
  const shopTag = shops ? `[shop~"^(${shops.join('|')})$"]` : '[shop]';
  const amenities = !shops || kind === 'cafe' ? `node[amenity~"cafe|restaurant|marketplace"](around:${radius},${lat},${lon});way[amenity~"cafe|restaurant|marketplace"](around:${radius},${lat},${lon});` : '';
  const query = `[out:json][timeout:20];(node${shopTag}(around:${radius},${lat},${lon});way${shopTag}(around:${radius},${lat},${lon});relation${shopTag}(around:${radius},${lat},${lon});${amenities});out center tags;`;
  try {
    let data, lastError;
    for (const endpoint of ['https://overpass.atownsend.org.uk/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) {
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'LocalLoop/1.1 (local prototype; nearby shop discovery)' }, body: new URLSearchParams({ data: query }), signal: AbortSignal.timeout(9000) });
        if (!r.ok) throw new Error(`OpenStreetMap query failed (${r.status})`);
        data = await r.json(); break;
      } catch (e) { lastError = e; }
    }
    if (!data) throw lastError || new Error('Nearby OpenStreetMap data is temporarily unavailable.');
    const shops = (data.elements || []).map(e => {
      const tags = e.tags || {}, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      const website = normalizeWebsite(tags.website || tags['contact:website'] || tags.url);
      if (!website) return null;
      const rawCategory = tags.shop || tags.amenity || 'shop';
      const category = categoryOfTag(rawCategory);
      return { id: `osm-${e.type}-${e.id}`, name: tags.name || pretty(category), category, lat, lon, address: [tags['addr:street'], tags['addr:housenumber'], tags['addr:city']].filter(Boolean).join(' ') || 'Address not listed', source: 'OpenStreetMap', website, url: `https://www.openstreetmap.org/${e.type}/${e.id}` };
    }).filter(Boolean);
    res.json({ shops, source: 'OpenStreetMap', count: shops.length });
  } catch (e) { res.status(502).json({ error: e.message || 'Nearby shop data is temporarily unavailable.' }); }
});
function pretty(s) { return String(s).replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase()); }
function normalizeWebsite(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  let candidate = value.split(/[;,]/)[0].trim();
  if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
  try { const url = new URL(candidate); return ['http:', 'https:'].includes(url.protocol) && url.hostname.includes('.') ? url.href : null; }
  catch { return null; }
}

app.get('/api/geocode', async (req, res) => {
  const raw = String(req.query.q || '').trim();
  // Nominatim needs a country hint for Irish postcodes, which are otherwise
  // ambiguous and not consistently indexed as Eircodes.
  const q = /\bIreland\b/i.test(raw) ? raw : `${raw}, Ireland`;
  if (q.length < 3) return res.status(400).json({ error: 'Enter at least 3 characters.' });
  try {
    const u = new URL('https://nominatim.openstreetmap.org/search'); u.searchParams.set('q', q); u.searchParams.set('format', 'jsonv2'); u.searchParams.set('limit', '1'); u.searchParams.set('countrycodes', 'ie');
    const r = await fetch(u, { headers: { 'User-Agent': 'LocalLoop/1.0 (local prototype)' }, signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error('Address lookup is temporarily unavailable.');
    const rows = await r.json(); if (!rows.length) return res.status(404).json({ error: 'No matching address found in Ireland.' });
    res.json({ lat: Number(rows[0].lat), lon: Number(rows[0].lon), label: rows[0].display_name });
  } catch (e) { res.status(502).json({ error: e.message }); }
});

// Search only interfaces a merchant explicitly publishes for agents. In
// particular, do not guess or scrape storefront search endpoints.
app.post('/api/catalog-search', async (req, res) => {
  const query = String(req.body?.query || '').trim();
  const shops = Array.isArray(req.body?.shops) ? req.body.shops.slice(0, 40) : [];
  if (!query || query.length > 120) return res.status(400).json({ error: 'Enter a product to search for.' });
  const results = [], statuses = [];
  for (const shop of shops) {
    let origin;
    try { origin = new URL(String(shop.website)); } catch { continue; }
    if (!['https:', 'http:'].includes(origin.protocol) || origin.username || origin.password || !origin.hostname.includes('.')) continue;
    const label = String(shop.name || origin.hostname).slice(0, 100);
    try {
      const robotsUrl = new URL('/robots.txt', origin.origin);
      const rr = await fetch(robotsUrl, { headers: { 'User-Agent': 'LocalLoop/1.0 (public catalogue discovery)' }, signal: AbortSignal.timeout(5000), redirect: 'error' });
      const robots = rr.ok ? await rr.text() : '';
      // Shopify UCP's merchant MCP endpoint is the only agent catalog API
      // currently supported. Require a robots.txt declaration before calling.
      const declared = /(?:https?:\/\/[^\s"'<>]+)?\/api\/ucp\/mcp\b/i.test(robots);
      if (!declared) { statuses.push({ shop: label, status: 'No supported public catalogue interface declared' }); continue; }
      const endpoint = new URL('/api/ucp/mcp', origin.origin);
      // Shopify's published hosted example profile is the no-account profile
      // used in its own Storefront Catalog quickstart.
      const profile = process.env.LOCAL_LOOP_UCP_PROFILE_URL || 'https://shopify.dev/ucp/agent-profiles/examples/2026-08-25/valid-with-capabilities.json';
      const init = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'MCP-Protocol-Version': '2024-11-05', 'User-Agent': 'LocalLoop/1.0 (public catalogue search)' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'Local Loop', version: '1.0.0' } } }), signal: AbortSignal.timeout(7000), redirect: 'error' });
      if (!init.ok) throw new Error(`Catalogue endpoint returned ${init.status}`);
      const initData = await init.json();
      const protocol = initData.result?.protocolVersion || '2024-11-05';
      const call = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'MCP-Protocol-Version': protocol, 'User-Agent': 'LocalLoop/1.0 (public catalogue search)' }, body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'search_catalog', arguments: { meta: { 'ucp-agent': { profile } }, catalog: { query, context: { address_country: 'IE', currency: 'EUR' }, pagination: { limit: 10 } } } } }), signal: AbortSignal.timeout(9000), redirect: 'error' });
      if (!call.ok) throw new Error(`Catalogue search returned ${call.status}`);
      const payload = await call.json();
      const structured = payload.result?.structuredContent;
      let entries = structured?.products || structured?.items || structured?.results || [];
      if (!Array.isArray(entries)) entries = [];
      for (const p of entries) {
        const variant = p.variants?.[0], money = p.price_range?.min || variant?.price || p.price;
        const suppliedUrl = p.url || p.product_url || p.link || variant?.url;
        const image = p.image_url || p.image?.url || p.images?.[0]?.url;
        results.push({ id: String(p.id || p.product_id || `${origin.hostname}-${results.length}`), name: p.title || p.name, price: money?.amount != null ? `${money.currency || '€'} ${(Number(money.amount) / (Number(money.amount) > 999 ? 100 : 1)).toFixed(2)}` : (typeof money === 'number' ? `€${money.toFixed(2)}` : undefined), image, url: suppliedUrl || origin.origin, productUrlSupplied: Boolean(suppliedUrl), shop: label, shopWebsite: origin.origin, onlineOnly: true });
      }
      statuses.push({ shop: label, status: entries.length ? `Found ${entries.length} online listing(s)` : 'Catalogue searched; no matching products' });
    } catch (e) { statuses.push({ shop: label, status: `Catalogue unavailable: ${e.name === 'TimeoutError' ? 'timed out' : 'request failed'}` }); }
  }
  res.json({ products: results.filter(p => p.name && p.url), statuses, source: 'Merchant-published UCP catalogues', message: results.length ? '' : 'No product results were returned by a connected merchant catalogue. Nearby shops remain category matches only.' });
});

app.get('/api/products', async (req, res) => {
  const token = process.env.HOBNIGHT_API_KEY;
  if (!token) return res.status(503).json({ configured: false, error: 'No live product feed is connected. Showing nearby shops with website links and demo product ideas; check each shop website for availability.' });
  const q = String(req.query.q || '').trim();
  try {
    const u = new URL('https://api.hobnight.com/api/products/search'); u.searchParams.set('q', q); u.searchParams.set('region', 'ie');
    const r = await fetch(u, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`Product source returned ${r.status}`);
    res.json(await r.json());
  } catch (e) { res.status(502).json({ configured: true, error: e.message }); }
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));
app.listen(PORT, () => console.log(`Local Loop API listening on http://localhost:${PORT}`));

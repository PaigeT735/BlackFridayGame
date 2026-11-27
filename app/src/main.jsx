import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { LocateFixed, Navigation, X, Check, ExternalLink, ArrowLeft, Footprints, Store, SlidersHorizontal } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import './style.css';
import { redeemDemoReward, toggleVisit } from './economy.js';
import { DEMO_CATALOG } from './demoCatalog.js';
import { CATEGORIES, categoryForSearch, labelFor } from './categories.js';
import { HAS_SERVER, distanceKm, fetchNearbyShops, geocodeIrish, searchCatalogues } from './api.js';
import { FACADES, shopSprite, sprite } from './sprites.js';

const DUBLIN = { lat: 53.3498, lon: -6.2603 };
const AVATAR_DEFAULT = { skin: '#c9855a', hair: '#38243c', style: 'spiky', eyes: '#283655', clothes: '#ff3b30', accessory: 'none' };
const CLOTHES = ['#ff3b30', '#0a84ff', '#ffcc00', '#34c759', '#8c62bb', '#1d1d1f'];

function read(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function write(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ }
}
function usePersisted(key, fallback) {
  const [v, setV] = useState(() => read(key, fallback));
  useEffect(() => write(key, v), [key, v]);
  return [v, setV];
}
const fmtKm = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`);
const walkMin = (km) => Math.max(1, Math.round(km * 12));

function shopIcon(shop, visited, active) {
  return L.divIcon({
    className: 'marker-wrap',
    html: `<div class="marker-shop${active ? ' is-active' : ''}"><img src="${shopSprite(FACADES[shop.category] || '#c7c9d1')}" alt="" />${visited ? `<img class="marker-coin" src="${sprite('coin')}" alt="" />` : ''}</div>`,
    iconSize: [36, 34],
    iconAnchor: [18, 32],
  });
}
const youIcon = (a) => L.divIcon({
  className: 'marker-wrap',
  html: `<div class="marker-you"><div class="avatar-map" style="--skin:${a.skin};--hair:${a.hair};--clothes:${a.clothes}"><i></i><b></b><em></em></div><span>You</span></div>`,
  iconSize: [44, 56],
  iconAnchor: [22, 50],
});

function MapView({ fit, mapRef }) {
  const map = useMap();
  useEffect(() => { mapRef.current = map; }, [map, mapRef]);
  useEffect(() => {
    if (!fit) return;
    if (fit.points.length > 1) map.flyToBounds(L.latLngBounds(fit.points), { padding: [56, 56], maxZoom: 17, duration: 0.8 });
    else if (fit.points.length === 1) map.flyTo(fit.points[0], 16, { duration: 0.8 });
  }, [fit, map]);
  return null;
}

function Avatar({ a, size = 'large' }) {
  return (
    <div className={`avatar ${size}`} style={{ '--skin': a.skin, '--hair': a.hair, '--clothes': a.clothes, '--eyes': a.eyes }}>
      <div className={`pixel-hair ${a.style}`}><i /></div>
      <div className="face"><i /><b /><em /></div>
      <div className="body"><i /><b /></div>
      {a.accessory !== 'none' && <span className={`accessory ${a.accessory}`}>{a.accessory === 'crown' ? '♛' : a.accessory === 'glasses' ? '▤' : '✦'}</span>}
    </div>
  );
}

function Coin({ size = 16 }) {
  return <img className="coin-img" src={sprite('coin')} width={size} height={size} alt="" />;
}

function Clouds() {
  return (
    <div className="clouds" aria-hidden="true">
      {[0, 1, 2].map((i) => <img key={i} src={sprite('cloud')} alt="" />)}
    </div>
  );
}

function App() {
  const [avatar, setAvatar] = usePersisted('pmq-avatar', AVATAR_DEFAULT);
  const [visits, setVisits] = usePersisted('pmq-visits', []);
  const [coins, setCoins] = usePersisted('pmq-coins', 0);
  const [rewards, setRewards] = usePersisted('pmq-rewards', []);

  const [location, setLocation] = useState(null);
  const [locStatus, setLocStatus] = useState('idle');
  const [address, setAddress] = useState('');
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [kind, setKind] = useState('all');
  const [maxKm, setMaxKm] = useState(2);
  const [shops, setShops] = useState([]);
  const [products, setProducts] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [priceFilter, setPriceFilter] = useState('any');
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [panel, setPanel] = useState(null);
  const [fit, setFit] = useState(null);
  const [pending, setPending] = useState(null);

  const mapRef = useRef(null);
  const addressRef = useRef(null);
  const requestId = useRef(0);

  const center = location || DUBLIN;
  const visibleShops = useMemo(
    () => shops.map((s) => ({ ...s, km: distanceKm(center, s) })).filter((s) => s.km <= maxKm).sort((a, b) => a.km - b.km),
    [shops, maxKm, center.lat, center.lon],
  );
  const selected = visibleShops.find((s) => s.id === selectedId) || shops.find((s) => s.id === selectedId) || null;

  const productPrice = (p) => {
    const n = typeof p.price === 'number' ? p.price : parseFloat(String(p.price || '').replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : null;
  };
  const shownProducts = products.filter((p) => {
    const price = productPrice(p);
    if (priceFilter === 'under50') return price !== null && price < 50;
    if (priceFilter === '50to150') return price !== null && price >= 50 && price <= 150;
    if (priceFilter === 'over150') return price !== null && price > 150;
    return true;
  });
  const ideas = searched ? DEMO_CATALOG[categoryForSearch(searched)] || [] : [];

  async function load(pos, nextKind, radiusKm, term) {
    const id = ++requestId.current;
    setLoading(true);
    setNotice(null);
    setSelectedId(null);
    try {
      const found = await fetchNearbyShops({ lat: pos.lat, lon: pos.lon, radiusKm, kind: nextKind });
      if (id !== requestId.current) return;
      setShops(found);
      const near = found.filter((s) => distanceKm(pos, s) <= radiusKm).slice(0, 12);
      setFit({ points: [[pos.lat, pos.lon], ...near.map((s) => [s.lat, s.lon])] });
      const explore = document.querySelector('.explore');
      if (explore && explore.getBoundingClientRect().top > window.innerHeight * 0.6) {
        explore.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }
      if (!found.length) {
        setNotice({ tone: 'info', text: `No ${nextKind === 'all' ? '' : labelFor(nextKind).toLowerCase() + ' '}shops are mapped within ${radiusKm} km. Try a bigger distance.` });
      } else if (term && nextKind === 'all') {
        setNotice({ tone: 'info', text: `We couldn't tell what kind of shop sells “${term}”, so here's everything nearby. Pick a category to narrow it down.` });
      }
      setProducts([]);
      setStatuses([]);
      if (term && found.length && HAS_SERVER) {
        const res = await searchCatalogues(term, found);
        if (id !== requestId.current) return;
        setProducts(res.products);
        setStatuses(res.statuses);
      }
    } catch (err) {
      if (id !== requestId.current) return;
      setShops([]);
      setNotice({ tone: 'error', text: err.message || 'Nearby search is unavailable right now.' });
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  function arrive(pos) {
    setLocation(pos);
    setLocStatus('ready');
    if (pending) {
      const term = pending;
      setPending(null);
      const k = categoryForSearch(term);
      setKind(k);
      setSearched(term);
      load(pos, k, maxKm, term);
    } else {
      load(pos, kind, maxKm, searched);
    }
  }

  function locate() {
    setNotice(null);
    if (!navigator.geolocation) {
      setLocStatus('denied');
      setNotice({ tone: 'error', text: "This browser can't share your location. Type an Eircode or address instead." });
      addressRef.current?.focus();
      return;
    }
    setLocStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (p) => arrive({ lat: p.coords.latitude, lon: p.coords.longitude, label: 'Your current location', accuracy: Math.round(p.coords.accuracy) }),
      (e) => {
        setLocStatus('denied');
        setNotice({ tone: 'error', text: e.code === 1 ? 'Location permission was turned off. Type an Eircode or address instead.' : "Couldn't get your location. Type an Eircode or address instead." });
        addressRef.current?.focus();
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  async function useAddress(e) {
    e?.preventDefault();
    if (!address.trim()) { addressRef.current?.focus(); return; }
    setLocStatus('loading');
    setNotice(null);
    try {
      const pos = await geocodeIrish(address);
      arrive({ ...pos, manual: true });
    } catch (err) {
      setLocStatus(location ? 'ready' : 'idle');
      setNotice({ tone: 'error', text: err.message });
    }
  }

  function search(e) {
    e?.preventDefault();
    const term = query.trim();
    if (!term) return;
    if (!location) {
      setPending(term);
      setNotice({ tone: 'info', text: `Where should we look for “${term}”? Use your location or type an Eircode and we'll search straight away.` });
      addressRef.current?.focus();
      return;
    }
    const k = categoryForSearch(term);
    setKind(k);
    setSearched(term);
    load(location, k, maxKm, term);
  }

  function chooseKind(k) {
    setKind(k);
    if (location) load(location, k, maxKm, k === categoryForSearch(searched) ? searched : '');
  }

  // Refetch when the distance slider settles.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    if (!location) return;
    const t = setTimeout(() => load(location, kind, maxKm, searched), 450);
    return () => clearTimeout(t);
  }, [maxKm]);

  function checkIn(shop) {
    const earned = read('pmq-earned-shop-ids', []);
    const next = toggleVisit({ visited: visits, earned, shopId: shop.id });
    setVisits(next.visited);
    if (next.earned !== earned) write('pmq-earned-shop-ids', next.earned);
    if (next.coinsDelta) setCoins((v) => v + next.coinsDelta);
  }

  function redeem(tier) {
    const id = `coupon-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const result = redeemDemoReward({ balance: coins, tier, shop: selected, history: rewards, id, date: new Date().toISOString() });
    if (!result.ok) { setNotice({ tone: 'error', text: result.error }); return; }
    setCoins(result.balance);
    setRewards([result.reward, ...rewards]);
  }

  function focusShop(s) {
    setSelectedId(s.id);
    mapRef.current?.flyTo([s.lat, s.lon], 17, { duration: 0.6 });
  }

  const locLabel = location ? (location.manual ? location.label : 'Your current location') : 'Location not set';
  const resultsTitle = searched ? `Shops for “${searched}”` : kind === 'all' ? 'Shops near you' : labelFor(kind);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner glass">
          <a className="brand" href="../" title="Back to the home page">
            <span className="brand-flag" aria-hidden="true" />
            <span>The Local Lap</span>
          </a>
          <nav className="tabs" aria-label="App">
            <button className={!panel ? 'is-on' : ''} onClick={() => setPanel(null)}>Explore</button>
            <button className={panel === 'character' ? 'is-on' : ''} onClick={() => setPanel('character')}>Character</button>
            <button className={panel === 'rewards' ? 'is-on' : ''} onClick={() => setPanel('rewards')}>Rewards</button>
          </nav>
          <button className="coin-pill" onClick={() => setPanel('rewards')} aria-label={`${coins} coins, open rewards`}>
            <Coin size={18} /><span className="pixel">{coins}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <Clouds />
          <div className="hero-inner">
            <div className="hero-copy">
              <h1>What are you after today?</h1>
              <p>Search for something and we'll show the shops near you that sell that kind of thing, on a map.</p>
              <form className="searchbar" onSubmit={search} role="search">
                <img src={sprite('search')} alt="" className="searchbar-icon" />
                <input aria-label="What are you looking for?" placeholder="Try headphones, trainers or a desk lamp" value={query} onChange={(e) => setQuery(e.target.value)} />
                <button className="btn btn-red" type="submit" disabled={loading}>{loading && searched ? 'Searching…' : 'Search'}</button>
              </form>
              <div className={`where ${pending ? 'is-asking' : ''}`}>
                <button className="btn btn-glass" onClick={locate} disabled={locStatus === 'loading'}>
                  <LocateFixed size={16} /> {locStatus === 'loading' ? 'Finding you…' : 'Use my location'}
                </button>
                <span className="where-or">or</span>
                <form className="eircode-form" onSubmit={useAddress}>
                  <input ref={addressRef} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Eircode or address" aria-label="Eircode or Irish address" />
                  <button className="btn btn-dark" type="submit" aria-label="Look up this Eircode" disabled={locStatus === 'loading'}><Navigation size={15} /></button>
                </form>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="speech pixel">{location ? `${visibleShops.length} shops nearby!` : 'Where are we?'}</div>
              <Avatar a={avatar} />
            </div>
          </div>
          <div className="hills" aria-hidden="true" />
        </section>

        {notice && (
          <div className={`notice notice-${notice.tone}`} role="status">
            <span>{notice.text}</span>
            <button onClick={() => setNotice(null)} aria-label="Dismiss"><X size={16} /></button>
          </div>
        )}

        <section className="explore">
          <div className="map-col">
            <div className="toolbar">
              <div className="chips" role="group" aria-label="Shop type">
                {CATEGORIES.map((c) => (
                  <button key={c} className={kind === c ? 'is-on' : ''} onClick={() => chooseKind(c)}>{labelFor(c)}</button>
                ))}
              </div>
              <label className="distance">
                <SlidersHorizontal size={15} />
                <span className="pixel">{maxKm} km</span>
                <input type="range" min="1" max="10" value={maxKm} onChange={(e) => setMaxKm(+e.target.value)} aria-label="Search distance in kilometres" />
              </label>
            </div>

            <div className="map-frame">
              <MapContainer center={[DUBLIN.lat, DUBLIN.lon]} zoom={13} zoomControl={false} scrollWheelZoom>
                <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
                <MapView fit={fit} mapRef={mapRef} />
                {location && <Marker position={[location.lat, location.lon]} icon={youIcon(avatar)} zIndexOffset={1000} title="You" />}
                {visibleShops.map((s) => (
                  <Marker key={s.id} position={[s.lat, s.lon]} icon={shopIcon(s, visits.includes(s.id), s.id === selectedId)} eventHandlers={{ click: () => setSelectedId(s.id) }} title={s.name} />
                ))}
              </MapContainer>

              <div className="map-chip glass"><span className="loc-dot" />{locLabel}{location?.accuracy ? <small>±{location.accuracy} m</small> : null}</div>
              {location && (
                <button className="map-locate glass" onClick={() => mapRef.current?.flyTo([location.lat, location.lon], 16)} aria-label="Centre map on you"><LocateFixed size={18} /></button>
              )}
              {loading && <div className="map-loading glass pixel">Looking around…</div>}
              {!location && !loading && (
                <div className="map-empty glass">
                  <b>Start your lap</b>
                  <span>Share your location or type an Eircode above to see the shops around you.</span>
                  <button className="btn btn-red" onClick={locate}>Use my location</button>
                </div>
              )}

              {selected && (
                <article className="shop-card glass">
                  <button className="close" onClick={() => setSelectedId(null)} aria-label="Close"><X size={16} /></button>
                  <div className="shop-card-head">
                    <img src={shopSprite(FACADES[selected.category] || '#c7c9d1')} alt="" />
                    <div>
                      <h3>{selected.name}</h3>
                      <small>{labelFor(selected.category)}{location ? `, ${fmtKm(distanceKm(center, selected))} away, about ${walkMin(distanceKm(center, selected))} min walk` : ''}</small>
                    </div>
                  </div>
                  {selected.address && <p>{selected.address}</p>}
                  {selected.hours && <p className="hours">Hours: {selected.hours}</p>}
                  <div className="shop-actions">
                    {location && (
                      <a className="btn btn-dark" href={`https://www.google.com/maps/dir/?api=1&origin=${center.lat},${center.lon}&destination=${selected.lat},${selected.lon}&travelmode=walking`} target="_blank" rel="noreferrer">
                        <Footprints size={15} /> Directions
                      </a>
                    )}
                    {selected.website && <a className="btn btn-light" href={selected.website} target="_blank" rel="noreferrer">Website <ExternalLink size={13} /></a>}
                    <button className={`btn ${visits.includes(selected.id) ? 'btn-done' : 'btn-coin'}`} onClick={() => checkIn(selected)}>
                      {visits.includes(selected.id) ? <><Check size={15} /> Checked in</> : <><Coin size={15} /> Check in, +10</>}
                    </button>
                  </div>
                  <small className="card-note">{searched ? "This shop's type matches your search. Check they have it before you travel." : 'Shop location from OpenStreetMap.'}</small>
                </article>
              )}
            </div>
            <div className="map-legend">
              <span><span className="legend-you" /> You</span>
              <span><img src={shopSprite('#c7c9d1')} alt="" /> Shop</span>
              <span><Coin size={12} /> Checked in</span>
              <span className="osm">Map © OpenStreetMap contributors</span>
            </div>
          </div>

          <aside className="side">
            <section className="results card">
              <div className="results-head">
                <h2>{resultsTitle}</h2>
                <span className="count pixel">{visibleShops.length}</span>
              </div>

              {products.length > 0 && (
                <div className="products">
                  <label className="price-filter">Price
                    <select value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
                      <option value="any">Any price</option>
                      <option value="under50">Under €50</option>
                      <option value="50to150">€50 to €150</option>
                      <option value="over150">Over €150</option>
                    </select>
                  </label>
                  {shownProducts.map((p, i) => (
                    <article className="product" key={p.id || i}>
                      {p.image && <img src={p.image} alt="" />}
                      <div>
                        <b>{p.name}</b>
                        <span className="product-price">{p.price || 'Price not listed'}</span>
                        <button className="link" onClick={() => { const s = shops.find((x) => x.name === p.shop); if (s) focusShop(s); }}>{p.shop}, show on map</button>
                        {p.url && <a href={p.url} target="_blank" rel="noreferrer">{p.productUrlSupplied ? 'View product' : 'Open store website'} <ExternalLink size={12} /></a>}
                        <small>Online listing. Check the shop has it in store.</small>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {loading && !visibleShops.length ? (
                <div className="empty"><img src={sprite('search')} alt="" className="bob" /><b>Looking around…</b><span>Checking the map for shops near you.</span></div>
              ) : visibleShops.length ? (
                <ol className="shop-list">
                  {visibleShops.map((s) => (
                    <li key={s.id}>
                      <button className={s.id === selectedId ? 'is-on' : ''} onClick={() => focusShop(s)}>
                        <img src={shopSprite(FACADES[s.category] || '#c7c9d1')} alt="" />
                        <span className="shop-info"><b>{s.name}</b><small>{labelFor(s.category)}</small></span>
                        <span className="shop-dist pixel">{fmtKm(s.km)}</span>
                        {visits.includes(s.id) && <Coin size={14} />}
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="empty">
                  <img src={sprite('pin')} alt="" />
                  <b>{location ? 'Nothing here yet' : 'Set your location to start'}</b>
                  <span>{location ? 'Try a bigger distance or another category.' : 'Use your location or an Eircode and nearby shops will show up here.'}</span>
                </div>
              )}

              {searched && !products.length && ideas.length > 0 && (
                <div className="ideas">
                  <b>Things these shops usually sell</b>
                  <div>{ideas.map((x) => <span key={x}>{x}</span>)}</div>
                  <small>Examples only, not live stock or prices.</small>
                </div>
              )}
              {statuses.length > 0 && (
                <details className="statuses">
                  <summary>Store catalogue check for {statuses.length} shops</summary>
                  {statuses.map((x, i) => <div key={i}><b>{x.shop}</b><span>{x.status}</span></div>)}
                </details>
              )}
              {searched && (
                <p className="source-note">
                  Shops are matched by type using OpenStreetMap, so they're likely to sell “{searched}” but stock isn't confirmed.
                  {HAS_SERVER ? ' Prices appear when a shop publishes its catalogue.' : ''}
                </p>
              )}
            </section>

            <section className="wallet card-dark">
              <Coin size={40} />
              <div>
                <small>Your coins</small>
                <b className="pixel">{coins}</b>
              </div>
              <button className="btn btn-coin" onClick={() => setPanel('rewards')}>Rewards</button>
            </section>
          </aside>
        </section>

        <section className="how">
          <div><span className="pixel">1</span><b>Find a shop</b><small>Search for something and pick from the shops on the map.</small></div>
          <div><span className="pixel">2</span><b>Check in when you're there</b><small>Every new shop you check in at is worth 10 coins.</small></div>
          <div><span className="pixel">3</span><b>Spend your coins</b><small>Swap coins for demo rewards, and dress up your character.</small></div>
        </section>

        <footer className="footer">
          <a href="../"><ArrowLeft size={14} /> Back to the home page</a>
          <span>Your location is only used for this search and never saved.</span>
        </footer>
      </main>

      {panel && (
        <div className="backdrop" onClick={() => setPanel(null)}>
          <section className="drawer glass" role="dialog" aria-modal="true" aria-label={panel === 'character' ? 'Character' : 'Rewards'} onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <h2>{panel === 'character' ? 'Make your character' : 'Rewards'}</h2>
              <button onClick={() => setPanel(null)} aria-label="Close"><X size={18} /></button>
            </div>
            {panel === 'character' ? (
              <>
                <div className="avatar-stage"><Avatar a={avatar} /><small>This is you on the map. Saved on this device.</small></div>
                <Choice label="Skin tone" values={['#f5c7a5', '#d99c76', '#c9855a', '#8e563b', '#603c30']} value={avatar.skin} change={(v) => setAvatar({ ...avatar, skin: v })} />
                <Choice label="Hair colour" values={['#38243c', '#201c21', '#cf784a', '#e8c35e', '#8758ae']} value={avatar.hair} change={(v) => setAvatar({ ...avatar, hair: v })} />
                <Choice label="Eye colour" values={['#283655', '#4f8559', '#67462e', '#5597a5']} value={avatar.eyes} change={(v) => setAvatar({ ...avatar, eyes: v })} />
                <Choice label="Outfit" values={CLOTHES} value={avatar.clothes} change={(v) => setAvatar({ ...avatar, clothes: v })} />
                <Options label="Hairstyle" value={avatar.style} options={['spiky', 'bob', 'long', 'cap']} change={(v) => setAvatar({ ...avatar, style: v })} />
                <Options label="Accessory" value={avatar.accessory} options={['none', 'crown', 'glasses', 'star']} change={(v) => setAvatar({ ...avatar, accessory: v })} />
                <button className="btn btn-red wide" onClick={() => setPanel(null)}><Check size={16} /> Done</button>
              </>
            ) : (
              <>
                <div className="balance card-dark"><Coin size={36} /><div><small>Balance</small><b className="pixel">{coins} coins</b></div></div>
                <div className="reward-shop">
                  <Store size={16} />
                  {selected ? <span>Reward for <b>{selected.name}</b></span> : <span>Pick a shop on the map first</span>}
                  <button className="link" onClick={() => setPanel(null)}>{selected ? 'Change' : 'Open map'}</button>
                </div>
                {[50, 150].map((tier) => (
                  <div className="tier" key={tier}>
                    <span className="tier-badge pixel">{tier === 50 ? '10%' : '20%'}</span>
                    <div><b>{tier === 50 ? '10% off' : '20% off'}</b><small>{coins >= tier ? `${tier} coins, ready` : `${tier} coins, ${tier - coins} to go`}</small></div>
                    <button className="btn btn-coin" disabled={coins < tier || !selected} onClick={() => redeem(tier)}>Redeem</button>
                  </div>
                ))}
                <p className="demo-warning"><b>Demo rewards.</b> These codes aren't real discounts yet. Shops need to sign up before rewards can be used.</p>
                <h3>Your rewards</h3>
                {rewards.length ? (
                  <ul className="history">
                    {rewards.map((r) => (
                      <li key={r.id}><img src={sprite('gift')} alt="" /><div><b>{r.tier === 50 ? '10%' : '20%'} off at {r.shop}</b><small>{new Date(r.date).toLocaleDateString()}</small><code>{r.code}</code></div><span className="pixel">−{r.tier}</span></li>
                    ))}
                  </ul>
                ) : <p className="muted">Rewards you redeem will show up here.</p>}
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function Choice({ label, values, value, change }) {
  return (
    <div className="choice">
      <b>{label}</b>
      <div>{values.map((v) => <button key={v} className={value === v ? 'is-on' : ''} style={{ '--swatch': v }} onClick={() => change(v)} aria-label={`${label} ${v}`} aria-pressed={value === v} />)}</div>
    </div>
  );
}
function Options({ label, value, options, change }) {
  return (
    <div className="choice">
      <b>{label}</b>
      <div className="options">{options.map((o) => <button key={o} className={value === o ? 'is-on' : ''} onClick={() => change(o)} aria-pressed={value === o}>{o.charAt(0).toUpperCase() + o.slice(1)}</button>)}</div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);

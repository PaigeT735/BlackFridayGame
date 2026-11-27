const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/* ---------- Starting lights (the one page-load moment) ---------- */
const lights = document.querySelector('#lights');
const hero = document.querySelector('.hero');
function go() {
  lights.className = 'lights go';
  lights.setAttribute('aria-label', 'Starting lights: green, go');
  hero.classList.add('is-go');
}
if (reduceMotion) {
  go();
} else {
  [1, 2, 3].forEach((n) => setTimeout(() => { lights.className = 'lights on-' + n; }, 300 + n * 480));
  setTimeout(go, 300 + 3 * 480 + 700);
}

/* ---------- Search demo (sample data) ---------- */
const stores = [
  { name: 'Market Lane Goods', meta: 'Independent shop, 0.8 km away', price: '€19.99' },
  { name: 'Northside Supply Co.', meta: 'Local favourite, 1.6 km away', price: '€24.50' },
  { name: 'Corner Shop', meta: 'Neighbourhood store, 2.4 km away', price: '€32.00' },
];

const form = document.querySelector('#search-form');
const input = document.querySelector('#product-search');
const panel = document.querySelector('#results-panel');
const results = document.querySelector('#store-results');
const resultQuery = document.querySelector('#result-query');

function renderResults(query) {
  const cleanQuery = query.trim() || 'wireless headphones';
  resultQuery.textContent = cleanQuery.replace(/^i need (a|an|some) /i, '').toLowerCase();
  results.replaceChildren();

  stores.forEach((store, index) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'store-result';
    row.setAttribute('aria-pressed', 'false');

    const rank = document.createElement('span');
    rank.className = 'store-rank';
    rank.textContent = String(index + 1);

    const detail = document.createElement('span');
    detail.className = 'store-detail';
    const name = document.createElement('b');
    name.textContent = store.name;
    const meta = document.createElement('small');
    meta.textContent = store.meta;
    detail.append(name, meta);

    const price = document.createElement('span');
    price.className = 'store-price';
    price.textContent = store.price;

    const select = document.createElement('span');
    select.className = 'store-select';
    select.setAttribute('aria-hidden', 'true');
    select.textContent = '✓';

    row.append(rank, detail, price, select);
    row.addEventListener('click', () => {
      results.querySelectorAll('.store-result').forEach((other) => {
        other.classList.remove('is-selected');
        other.setAttribute('aria-pressed', 'false');
      });
      row.classList.add('is-selected');
      row.setAttribute('aria-pressed', 'true');
    });
    results.append(row);
  });

  panel.hidden = false;
  panel.style.animation = 'none';
  void panel.offsetWidth;
  panel.style.animation = '';
  panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  renderResults(input.value);
});

document.querySelectorAll('[data-query]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-query]').forEach((item) => item.classList.remove('is-picked'));
    button.classList.add('is-picked');
    input.value = button.dataset.query;
    renderResults(input.value);
  });
});

/* ---------- The lap: scroll-scrubbed track ---------- */
const lapScroll = document.querySelector('#lap-scroll');
const trackPath = document.querySelector('#track-path');
const trail = document.querySelector('#track-trail');
const kart = document.querySelector('#track-kart');
const cpGroup = document.querySelector('#checkpoints');
const steps = [...document.querySelectorAll('.step')];
const railItems = [...document.querySelectorAll('.step-rail li')];
const trackLength = trackPath.getTotalLength();
const cpFractions = [0.09, 0.34, 0.59, 0.84];
const SVG_NS = 'http://www.w3.org/2000/svg';

trail.style.strokeDasharray = trackLength;
trail.style.strokeDashoffset = trackLength;

const cpNodes = cpFractions.map((f, i) => {
  const pt = trackPath.getPointAtLength(f * trackLength);
  const g = document.createElementNS(SVG_NS, 'g');
  g.setAttribute('class', 'cp');
  g.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
  const c = document.createElementNS(SVG_NS, 'circle');
  c.setAttribute('r', 15);
  const t = document.createElementNS(SVG_NS, 'text');
  t.textContent = i + 1;
  g.append(c, t);
  cpGroup.append(g);
  return g;
});

let currentStep = -1;
function updateLap() {
  const rect = lapScroll.getBoundingClientRect();
  const travel = rect.height - window.innerHeight;
  const p = travel > 0 ? clamp(-rect.top / travel) : 0;

  const len = p * trackLength;
  const pt = trackPath.getPointAtLength(len);
  const ahead = trackPath.getPointAtLength(Math.min(trackLength, len + 1));
  const behind = trackPath.getPointAtLength(Math.max(0, len - 1));
  const angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI;
  kart.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${angle})`);
  trail.style.strokeDashoffset = trackLength - len;

  let step = 0;
  cpFractions.forEach((f, i) => {
    const lit = p >= f;
    cpNodes[i].classList.toggle('is-lit', lit);
    if (lit) step = i;
  });

  if (step !== currentStep) {
    currentStep = step;
    steps.forEach((el, i) => {
      el.classList.toggle('is-active', i === step);
    });
    railItems.forEach((li, i) => {
      li.classList.toggle('is-on', i === step);
      li.classList.toggle('is-done', i < step);
      if (i === step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }
}

/* ---------- Statement: words light up as you read ---------- */
const revealText = document.querySelector('#reveal-text');
const words = revealText.textContent.trim().split(/\s+/);
revealText.setAttribute('aria-label', revealText.textContent.trim());
revealText.replaceChildren(...words.flatMap((word, i) => {
  const span = document.createElement('span');
  span.className = 'w';
  span.setAttribute('aria-hidden', 'true');
  span.textContent = word;
  return i < words.length - 1 ? [span, document.createTextNode(' ')] : [span];
}));
const wordSpans = [...revealText.querySelectorAll('.w')];

function updateReveal() {
  if (reduceMotion) { wordSpans.forEach((w) => w.classList.add('is-on')); return; }
  const rect = revealText.getBoundingClientRect();
  const vh = window.innerHeight;
  const q = clamp((vh * 0.82 - rect.top) / (rect.height + vh * 0.35));
  const on = Math.round(q * wordSpans.length);
  wordSpans.forEach((w, i) => w.classList.toggle('is-on', i < on));
}

/* ---------- Dashboard gauge ---------- */
const gaugeTile = document.querySelector('.tile-gauge');
const needle = document.querySelector('#gauge-needle');
const arc = document.querySelector('#gauge-arc');
const saving = document.querySelector('#saving');
const SAVING = 12; // €32.00 − €19.99, rounded down, sample lap
const GAUGE_MAX = 20;

function runGauge() {
  const f = SAVING / GAUGE_MAX;
  needle.style.transform = `rotate(${-90 + 180 * f}deg)`;
  arc.style.strokeDashoffset = 100 - f * 100;
  if (reduceMotion) { saving.textContent = '€' + SAVING; return; }
  const start = performance.now();
  const tick = (now) => {
    const t = clamp((now - start) / 1500);
    const eased = 1 - Math.pow(1 - t, 3);
    saving.textContent = '€' + Math.round(eased * SAVING);
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
needle.style.transformOrigin = '150px 160px';
needle.style.transform = 'rotate(-90deg)';
needle.removeAttribute('transform');

if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { runGauge(); io.disconnect(); }
  }, { threshold: 0.45 });
  io.observe(gaugeTile);
} else {
  runGauge();
}

/* ---------- Nav + finish flag ---------- */
const nav = document.querySelector('#nav');
const navProgress = document.querySelector('#nav-progress');
const checkerBand = document.querySelector('#checker-band');
const darkSections = [...document.querySelectorAll('.lap, .finish')];

function updateChrome() {
  const y = window.scrollY;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  nav.classList.toggle('is-scrolled', y > 40);
  const navMid = 40;
  nav.classList.toggle('is-dark', darkSections.some((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= navMid && r.bottom >= navMid;
  }));
  navProgress.style.transform = `scaleX(${scrollable > 0 ? clamp(y / scrollable) : 0})`;
  if (!reduceMotion) checkerBand.style.transform = `translateX(${((y * 0.4) % 64) - 32}px)`;
}

let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateLap();
    updateReveal();
    updateChrome();
    ticking = false;
  });
}
window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);
onScroll();

/* ---------- Mobile menu ---------- */
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('#nav-links');
function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  navLinks.classList.toggle('is-open', open);
}
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

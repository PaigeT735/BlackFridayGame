const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* ==========================================================
   Pixel sprites
   ========================================================== */
const PAL = {
  K: '#1d1d1f', G: '#55575f', R: '#ff3b30', D: '#b8231b', L: '#ff8a80',
  Y: '#ffcc00', O: '#c98d00', W: '#ffffff', S: '#9a9ca5', E: '#2a2c32',
  B: '#d4eeff', T: '#237a3a', U: '#2f9a49', V: '#46b85e',
  A: '#8fd3ff', H: '#c7c9d1',
};

function makeSprite(rows) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      g.fillStyle = PAL[ch];
      g.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

const KART_REAR = makeSprite([
  '............KKKKKKKK............',
  '..........KKYYYYYYYYKK..........',
  '.........KYYWWWWWWWWYYK.........',
  '........KYYYYYYYYYYYYYYK........',
  '........KYYYYYYYYYYYYYYK........',
  '........KOYYYYYYYYYYYYOK........',
  '.........KOOYYYYYYYYOOK.........',
  '..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..',
  '..KLLLLLLLLLLLLLLLLLLLLLLLLLLK..',
  '..KDDDDDDDDDDDDDDDDDDDDDDDDDDK..',
  'KKKKKKKKKSKKKKKKKKKKKKKKSKKKKKKK',
  'KGGGGGKKRSRRRRRRRRRRRRRRSRKKGGGG',
  'KKKKKKKRRRRRRRRRRRRRRRRRRRRKKKKK',
  'KGGGGGKRRRLRRRRRRRRRRRRRLRRKGGGK',
  'KKKKKKKRRRRRRRRRRRRRRRRRRRRKKKKK',
  'KGGGGGKRRDDDDWWWWWWWWDDDDRRKGGGK',
  'KKKKKKKRRDDDDWWWWWWWWDDDDRRKKKKK',
  'KGGGGGKRRDDDDDDDDDDDDDDDDRRKGGGK',
  'KKKKKKKDDDDDDDDDDDDDDDDDDDDKKKKK',
  'KGGGGGKKKKSSKKKKKKKKKKSSKKKKGGGK',
  'KKKKKKK...KEK......KEK...KKKKKKK',
  '.KKKKK....................KKKKK.',
]);

const KART_TOP = makeSprite([
  'KKK.....KKK.',
  'KKK.....KKK.',
  '.DRRRRRRRRR.',
  'DRRRYYRRRRRL',
  'DRRRYWRRRRRL',
  'DRRRYYRRRRRL',
  '.DRRRRRRRRR.',
  'KKK.....KKK.',
  'KKK.....KKK.',
]);

const COIN_ON = makeSprite([
  '..OOO..',
  '.OYYYO.',
  'OYWYYYO',
  'OYWYYYO',
  'OYYYYYO',
  '.OYYYO.',
  '..OOO..',
]);
const COIN_OFF = makeSprite([
  '..WWW..',
  '.WEEEW.',
  'WEEEEEW',
  'WEEEEEW',
  'WEEEEEW',
  '.WEEEW.',
  '..WWW..',
]);
const TREE = makeSprite([
  '.TTT.',
  'TVUTT',
  'TUUTT',
  'TTTTT',
  '.TTT.',
]);
const CLOUDS = [
  makeSprite([
    '......WWWW..........',
    '....WWWWWWWW..WWW...',
    '..WWWWWWWWWWWWWWWWW.',
    '.WWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWW',
    'WWWWWWWWWWWWWWWWWWWW',
    '.BBBBBBBBBBBBBBBBBB.',
    '...BBBBBBB..BBBBB...',
  ]),
  makeSprite([
    '....WWWW......',
    '..WWWWWWWWWW..',
    '.WWWWWWWWWWWWW',
    'WWWWWWWWWWWWWW',
    '.BBBBBBBBBBBB.',
    '...BBBB..BBB..',
  ]),
];

const VAN_TOP = makeSprite([
  '.KKKKKKKKKKKKKKKK.',
  'KWWWWWWWWWWWKAAAKK',
  'KWHHHHHHHHHWKAAAAK',
  'KWHHHHHHHHHWKAAAAK',
  'KWHHHHHHHHHWKAAAAK',
  'KWHHHHHHHHHWKAAAAK',
  'KWHHHHHHHHHWKAAAAK',
  'KWWWWWWWWWWWKAAAKK',
  '.KKKKKKKKKKKKKKKK.',
]);
const HEADPHONES = makeSprite([
  '....KKKKKK....',
  '..KKSSSSSSKK..',
  '.KSS......SSK.',
  '.KS........SK.',
  'KS..........SK',
  'KS..........SK',
  'KKKK......KKKK',
  'KRLK......KRLK',
  'KRRK......KRRK',
  'KDRK......KDRK',
  'KKKK......KKKK',
]);
const TRAINER = makeSprite([
  '.KKKK...........',
  'KWWWWK..........',
  'KWWWWWKK........',
  'KWWAWAWWKK......',
  'KWWWWWWWWWKKK...',
  'KWWWWWWWWWWWWKK.',
  'KRRRWWWWWWWWWWWK',
  'KWWWWWWWWWWWWWWK',
  'KKKKKKKKKKKKKKKK',
  '.KGGGGGGGGGGGGK.',
]);
const BAG = makeSprite([
  '....KKKK....',
  '...K....K...',
  '...K....K...',
  'KKKKKKKKKKKK',
  'KRRRRRRRRRRK',
  'KRRRRYYRRRRK',
  'KRRRYYYYRRRK',
  'KRRRRYYRRRRK',
  'KRRRRRRRRRRK',
  'KRRRRRRRRRRK',
  'KDDDDDDDDDDK',
  'KKKKKKKKKKKK',
]);
const SPRITES = { van: VAN_TOP, kart: KART_TOP, headphones: HEADPHONES, trainer: TRAINER, bag: BAG };
document.querySelectorAll('img[data-sprite]').forEach((img) => {
  img.src = SPRITES[img.dataset.sprite].toDataURL();
});

function addClouds(container, variants) {
  if (!container) return;
  variants.forEach((v) => {
    const img = new Image();
    img.alt = '';
    img.src = CLOUDS[v].toDataURL();
    container.append(img);
  });
}
addClouds(document.querySelector('#hero-clouds'), [0, 0, 1, 1]);
addClouds(document.querySelector('#results-clouds'), [1, 0, 1]);

function fitCanvas(canvas, pixelSize, minW, maxW) {
  const cssW = canvas.clientWidth || 1;
  const cssH = canvas.clientHeight || 1;
  const w = Math.round(clamp(cssW / pixelSize, minW, maxW));
  const h = Math.max(24, Math.round(w * cssH / cssW));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  return g;
}

/* ==========================================================
   Hero: pseudo-3D pixel road + starting lights
   ========================================================== */
const roadCanvas = document.querySelector('#road');
const hero = document.querySelector('.hero');
const lights = document.querySelector('#lights');
const road = { traveled: 0, speed: 0, go: false, bounce: 0, bounceT: 0, puffs: [], visible: true, last: 0 };
const LINE = 1.0;

function drawHills(g, W, base, layers) {
  layers.forEach(({ color, height, f1, f2, phase }) => {
    g.fillStyle = color;
    for (let x = 0; x < W; x++) {
      const h = Math.round(height + Math.sin(x * f1 + phase) * height * 0.45 + Math.sin(x * f2 + phase * 2) * height * 0.2);
      g.fillRect(x, base - h, 1, h);
    }
  });
}

function drawRoad() {
  const g = fitCanvas(roadCanvas, 6, 150, 240);
  const W = roadCanvas.width;
  const H = roadCanvas.height;
  const horizon = Math.round(H * 0.24);
  g.clearRect(0, 0, W, H);

  drawHills(g, W, horizon, [
    { color: '#a9e8b8', height: H * 0.13, f1: 0.045, f2: 0.12, phase: 1 },
    { color: '#79d592', height: H * 0.07, f1: 0.07, f2: 0.19, phase: 3.2 },
  ]);

  for (let y = horizon; y < H; y++) {
    const persp = (y - horizon + 1) / (H - horizon);
    const world = 1 / persp + road.traveled;
    const stripe = Math.floor(world * 5) % 2;
    const cx = W / 2 + Math.pow(1 - persp, 3) * W * 0.2;
    const half = W * 0.035 + persp * W * 0.42;
    const curb = Math.max(1, Math.round(half * 0.1));
    const left = Math.round(cx - half);
    const right = Math.round(cx + half);

    g.fillStyle = stripe ? '#49c565' : '#3db458';
    g.fillRect(0, y, W, 1);
    g.fillStyle = stripe ? '#ff3b30' : '#ffffff';
    g.fillRect(left - curb, y, curb, 1);
    g.fillRect(right, y, curb, 1);
    g.fillStyle = stripe ? '#62656f' : '#5a5d67';
    g.fillRect(left, y, right - left, 1);

    if (world >= LINE && world < LINE + 0.16) {
      const cells = 12;
      const band = Math.floor((world - LINE) / 0.08);
      for (let i = 0; i < cells; i++) {
        const x0 = Math.round(left + (i * (right - left)) / cells);
        const x1 = Math.round(left + ((i + 1) * (right - left)) / cells);
        g.fillStyle = (i + band) % 2 ? '#1d1d1f' : '#ffffff';
        g.fillRect(x0, y, x1 - x0, 1);
      }
    } else if (stripe === 0) {
      const lw = Math.max(1, Math.round(half * 0.035));
      g.fillStyle = '#e4e6ea';
      g.fillRect(Math.round(cx - lw / 2), y, lw, 1);
    }
  }

  const kx = Math.round(W / 2 - KART_REAR.width / 2);
  const ky = H - KART_REAR.height - 1 - road.bounce;
  g.fillStyle = 'rgba(0,0,0,.28)';
  g.fillRect(kx + 2, H - 2, KART_REAR.width - 4, 2);
  g.drawImage(KART_REAR, kx, ky);

  road.puffs.forEach((p) => {
    if (p.age < 0) return;
    const s = Math.round(1 + p.age * 3);
    g.fillStyle = `rgba(255,255,255,${(1 - p.age).toFixed(2)})`;
    g.fillRect(Math.round(kx + p.x - s / 2), Math.round(ky + p.y + p.age * 4), s, s);
  });
}

function roadLoop(now) {
  const dt = Math.min(0.05, (now - (road.last || now)) / 1000);
  road.last = now;
  if (road.go) {
    road.speed += (2 - road.speed) * Math.min(1, dt * 0.9);
    road.traveled += road.speed * dt;
    road.bounceT += dt;
    if (road.bounceT > 0.11) { road.bounceT = 0; road.bounce = road.bounce ? 0 : 1; }
  }
  road.puffs.forEach((p) => { p.age += dt * 1.3; p.x += p.vx * dt; });
  road.puffs = road.puffs.filter((p) => p.age < 1);
  drawRoad();
  if (road.visible) requestAnimationFrame(roadLoop);
  else road.last = 0;
}

function go() {
  lights.className = 'lights go';
  lights.setAttribute('aria-label', 'Starting lights: green, go');
  if (reduceMotion) return;
  road.go = true;
  for (let i = 0; i < 6; i++) {
    road.puffs.push({ x: i % 2 ? 22 : 10, y: 20, vx: (i % 2 ? 1 : -1) * (4 + i * 2), age: -i * 0.08 });
  }
}

if (reduceMotion) {
  go();
  drawRoad();
  window.addEventListener('resize', drawRoad);
} else {
  [1, 2, 3].forEach((n) => setTimeout(() => { lights.className = 'lights on-' + n; }, 300 + n * 480));
  setTimeout(go, 300 + 3 * 480 + 700);
  new IntersectionObserver((entries) => {
    const vis = entries[0].isIntersecting;
    if (vis && !road.visible) { road.visible = true; requestAnimationFrame(roadLoop); }
    road.visible = vis;
  }).observe(hero);
  requestAnimationFrame(roadLoop);
}

/* ==========================================================
   The lap: a pixel track that drives itself
   ========================================================== */
const TRACK_D = 'M300 72 C430 72 528 104 528 214 C528 312 424 318 404 380 C384 446 476 468 462 520 C448 566 384 540 300 540 C196 540 88 548 78 462 C70 382 172 372 172 300 C172 232 72 230 82 160 C92 92 192 72 300 72 Z';
const N = 192;
const S = N / 600;
const CP = [0.09, 0.34, 0.59, 0.84];
const LAP_MS = 22000;

const trackCanvas = document.querySelector('#track');
trackCanvas.width = N;
trackCanvas.height = N;
const tg = trackCanvas.getContext('2d');
tg.imageSmoothingEnabled = false;

// Sample the path once (an SVG path element does the measuring).
const measureSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
measureSvg.setAttribute('width', '0');
measureSvg.setAttribute('height', '0');
measureSvg.setAttribute('aria-hidden', 'true');
measureSvg.style.position = 'absolute';
const measurePath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
measurePath.setAttribute('d', TRACK_D);
measureSvg.append(measurePath);
document.body.append(measureSvg);
const trackLen = measurePath.getTotalLength();
const SAMPLES = 720;
const pts = Array.from({ length: SAMPLES + 1 }, (_, i) => {
  const a = measurePath.getPointAtLength((i / SAMPLES) * trackLen);
  const b = measurePath.getPointAtLength(Math.min(trackLen, ((i + 1) / SAMPLES) * trackLen));
  const c = i === SAMPLES ? measurePath.getPointAtLength(0.5) : b;
  return { x: a.x * S, y: a.y * S, angle: Math.atan2(c.y - a.y, c.x - a.x) };
});
measureSvg.remove();

const trackBase = (() => {
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d');
  const path = new Path2D(TRACK_D);

  g.fillStyle = '#3fb95a';
  g.fillRect(0, 0, N, N);
  g.save();
  g.scale(S, S);
  g.lineJoin = 'round';
  g.lineWidth = 68; g.strokeStyle = '#ffffff'; g.stroke(path);
  g.setLineDash([14, 14]); g.strokeStyle = '#ff3b30'; g.stroke(path);
  g.setLineDash([]); g.lineWidth = 54; g.strokeStyle = '#555862'; g.stroke(path);
  g.setLineDash([12, 16]); g.lineWidth = 4; g.strokeStyle = '#9a9da6'; g.stroke(path);
  g.restore();

  // Snap every pixel to the palette so edges stay crisp.
  const palette = [[63, 185, 90], [255, 255, 255], [255, 59, 48], [85, 88, 98], [154, 157, 166]];
  const img = g.getImageData(0, 0, N, N);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let best = 0;
    let bestDist = Infinity;
    palette.forEach((p, k) => {
      const dist = (d[i] - p[0]) ** 2 + (d[i + 1] - p[1]) ** 2 + (d[i + 2] - p[2]) ** 2;
      if (dist < bestDist) { bestDist = dist; best = k; }
    });
    let col = palette[best];
    if (best === 0) {
      const px = (i / 4) % N;
      const py = Math.floor(i / 4 / N);
      col = ((px >> 3) + (py >> 3)) & 1 ? [63, 185, 90] : [55, 172, 82];
    }
    d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);

  // Trees, kept off the tarmac.
  let seed = 7;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const placed = [];
  g.save();
  g.scale(S, S);
  g.lineWidth = 110;
  for (let tries = 0; tries < 400 && placed.length < 26; tries++) {
    const x = Math.round(4 + rand() * (N - 9));
    const y = Math.round(4 + rand() * (N - 9));
    if (g.isPointInStroke(path, x + 2, y + 2)) continue;
    if (placed.some((p) => Math.abs(p.x - x) < 9 && Math.abs(p.y - y) < 9)) continue;
    placed.push({ x, y });
  }
  g.restore();
  placed.forEach((p) => g.drawImage(TREE, p.x, p.y));

  // Start / finish line.
  const sx = Math.round(pts[0].x) - 1;
  const sy = Math.round(pts[0].y);
  for (let y = sy - 8; y < sy + 8; y += 2) {
    for (let col = 0; col < 2; col++) {
      g.fillStyle = ((y - sy + 8) / 2 + col) % 2 ? '#1d1d1f' : '#ffffff';
      g.fillRect(sx + col * 2, y, 2, 2);
    }
  }
  return c;
})();

const lap = { p: 0, n: 1, playing: !reduceMotion, inView: false, last: 0, step: -1 };
const tabs = [...document.querySelectorAll('.tab')];
const panels = [...document.querySelectorAll('.step')];
const stepBar = document.querySelector('#step-progress');
const playBtn = document.querySelector('#play');
const playLabel = document.querySelector('#play-label');

function stepFor(p) {
  let s = 0;
  CP.forEach((f, i) => { if (p >= f) s = i; });
  return s;
}

function renderTrack() {
  tg.drawImage(trackBase, 0, 0);

  const upto = Math.floor(lap.p * SAMPLES);
  tg.fillStyle = '#ffcc00';
  let lx = -1;
  let ly = -1;
  for (let i = 0; i <= upto; i++) {
    const x = Math.round(pts[i].x) - 1;
    const y = Math.round(pts[i].y) - 1;
    if (x === lx && y === ly) continue;
    tg.fillRect(x, y, 2, 2);
    lx = x; ly = y;
  }

  CP.forEach((f) => {
    const pt = pts[Math.round(f * SAMPLES)];
    tg.drawImage(lap.p >= f ? COIN_ON : COIN_OFF, Math.round(pt.x) - 3, Math.round(pt.y) - 3);
  });

  const k = pts[Math.min(SAMPLES, Math.round(lap.p * SAMPLES))];
  const snap = Math.PI / 8;
  tg.save();
  tg.translate(Math.round(k.x), Math.round(k.y));
  tg.rotate(Math.round(k.angle / snap) * snap);
  tg.drawImage(KART_TOP, -6, -5);
  tg.restore();
}

function updateLapUI() {
  const step = stepFor(lap.p);
  const start = step === 0 ? 0 : CP[step];
  const end = step === CP.length - 1 ? 1 : CP[step + 1];
  stepBar.style.transform = `scaleX(${clamp((lap.p - start) / (end - start), 0, 1)})`;

  if (step === lap.step) return;
  lap.step = step;
  tabs.forEach((t, i) => {
    const on = i === step;
    t.classList.toggle('is-on', on);
    t.classList.toggle('is-done', i < step);
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
  });
  panels.forEach((el, i) => { el.hidden = i !== step; });
}

function lapLoop(now) {
  const dt = lap.last ? now - lap.last : 0;
  lap.last = now;
  if (lap.playing) {
    lap.p += dt / LAP_MS;
    if (lap.p >= 1) { lap.p -= 1; lap.n += 1; }
  }
  renderTrack();
  updateLapUI();
  if (lap.inView && lap.playing) requestAnimationFrame(lapLoop);
  else lap.last = 0;
}

function kickLap() {
  lap.last = 0;
  requestAnimationFrame(lapLoop);
}

function jumpTo(step) {
  lap.p = step === 0 ? 0 : CP[step] + 0.001;
  if (!lap.playing || !lap.inView) { renderTrack(); updateLapUI(); }
}

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => jumpTo(i));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    jumpTo(next);
    tabs[next].focus();
  });
});

function setPlaying(on) {
  lap.playing = on;
  playBtn.setAttribute('aria-pressed', String(!on));
  playLabel.textContent = on ? 'Pause' : 'Play';
  if (on && lap.inView) kickLap();
}
playBtn.addEventListener('click', () => setPlaying(!lap.playing));
setPlaying(lap.playing);

new IntersectionObserver((entries) => {
  const was = lap.inView;
  lap.inView = entries[0].isIntersecting;
  if (lap.inView && !was && lap.playing) kickLap();
}, { threshold: 0.25 }).observe(document.querySelector('.screen'));

renderTrack();
updateLapUI();

/* ==========================================================
   Results backdrop: pixel hills
   ========================================================== */
const scene = document.querySelector('#results-scene');
function drawScene() {
  const g = fitCanvas(scene, 6, 120, 260);
  const W = scene.width;
  const H = scene.height;
  g.clearRect(0, 0, W, H);
  const ground = Math.round(H * 0.62);
  drawHills(g, W, Math.round(H * 0.5), [{ color: '#a9e8b8', height: H * 0.22, f1: 0.03, f2: 0.09, phase: 0.4 }]);
  drawHills(g, W, ground, [{ color: '#79d592', height: H * 0.18, f1: 0.05, f2: 0.14, phase: 2.1 }]);
  for (let y = ground; y < H; y++) {
    const band = Math.floor(((y - ground) / (H - ground)) ** 0.6 * 8) % 2;
    g.fillStyle = band ? '#49c565' : '#3db458';
    g.fillRect(0, y, W, 1);
  }
}
drawScene();

/* ==========================================================
   Nav, finish flag, menu
   ========================================================== */
const nav = document.querySelector('#nav');
const checkerBand = document.querySelector('#checker-band');
const darkSections = [...document.querySelectorAll('.lap, .finish')];

function updateChrome() {
  const y = window.scrollY;
  nav.classList.toggle('is-dark', darkSections.some((s) => {
    const r = s.getBoundingClientRect();
    return r.top <= 40 && r.bottom >= 40;
  }));
  if (!reduceMotion) checkerBand.style.transform = `translateX(${((y * 0.4) % 48) - 24}px)`;
}

let ticking = false;
window.addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { updateChrome(); ticking = false; });
}, { passive: true });
window.addEventListener('resize', () => { drawScene(); if (reduceMotion) drawRoad(); });
updateChrome();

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

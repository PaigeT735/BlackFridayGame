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
const PIN = makeSprite([
  '..KKKKK..',
  '.KRRRRRK.',
  'KRRWWWRRK',
  'KRRWWWRRK',
  'KRRWWWRRK',
  '.KRRRRRK.',
  '.KRRRRRK.',
  '..KRRRK..',
  '...KRK...',
  '....K....',
]);
const SEARCH = makeSprite([
  '..KKKK...',
  '.KAAAAK..',
  'KAWAAAAK.',
  'KAAAAAAK.',
  'KAAAAAAK.',
  '.KAAAAK..',
  '..KKKKKK.',
  '......KKK',
  '.......KK',
]);
const SHOP = makeSprite([
  'RWRWRWRWR',
  'RWRWRWRWR',
  'KKKKKKKKK',
  'KHHHHHHHK',
  'KHAAHKKHK',
  'KHAAHKYHK',
  'KHHHHKHHK',
  'KKKKKKKKK',
]);
const SPRITES = { van: VAN_TOP, kart: KART_TOP, headphones: HEADPHONES, trainer: TRAINER, bag: BAG, pin: PIN, search: SEARCH, shop: SHOP, coin: COIN_ON };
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
   How it works: an example search on a pixel map of Dublin
   ========================================================== */
const N = 192;
const STEP_MS = 5500;
const STEPS = 4;
const ROADS_H = [30, 62, 130, 162];
const ROADS_V = [28, 70, 118, 160];
const RIVER = [90, 104];
const SHOPS = [
  { name: 'Market Lane Goods', price: '€19.99', x: 88, y: 121, best: true },
  { name: 'Northside Supply Co.', price: '€24.50', x: 134, y: 53 },
  { name: 'Corner Shop', price: '€32.00', x: 46, y: 53 },
];
const YOU = { x: 31, y: 150 };
const ROUTE = [[31, 150], [31, 133], [92, 133]];

const mapCanvas = document.querySelector('#map');
mapCanvas.width = N;
mapCanvas.height = N;
const mg = mapCanvas.getContext('2d');
mg.imageSmoothingEnabled = false;

const mapBase = (() => {
  const c = document.createElement('canvas');
  c.width = N;
  c.height = N;
  const g = c.getContext('2d');
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

  g.fillStyle = '#eef3e4';
  g.fillRect(0, 0, N, N);

  // City blocks with little buildings, plus two parks.
  const xs = [0, ...ROADS_V.map((x) => [x, x + 6]).flat(), N];
  const ys = [0, ...ROADS_H.map((y) => [y, y + 6]).flat(), N];
  const roofs = ['#f6d6a8', '#f2b8a2', '#cfe3f7', '#e8d4f0', '#f9e7b5', '#d9e8c4'];
  for (let i = 0; i < xs.length; i += 2) {
    for (let k = 0; k < ys.length; k += 2) {
      const x0 = xs[i] + 2;
      const x1 = xs[i + 1] - 2;
      const y0 = ys[k] + 2;
      const y1 = ys[k + 1] - 2;
      if (x1 - x0 < 4 || y1 - y0 < 4) continue;
      const isPark = (i === 6 && k === 6) || (i === 0 && k === 2);
      if (isPark) {
        g.fillStyle = '#9fd99a';
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
        for (let t = 0; t < 6; t++) {
          g.drawImage(TREE, Math.round(x0 + 1 + rand() * (x1 - x0 - 6)), Math.round(y0 + 1 + rand() * (y1 - y0 - 6)));
        }
        continue;
      }
      for (let bx = x0; bx < x1 - 3; ) {
        const w = Math.min(x1 - bx, 6 + Math.floor(rand() * 7));
        for (let by = y0; by < y1 - 3; ) {
          const h = Math.min(y1 - by, 5 + Math.floor(rand() * 6));
          g.fillStyle = roofs[Math.floor(rand() * roofs.length)];
          g.fillRect(bx, by, w - 1, h - 1);
          g.fillStyle = 'rgba(0,0,0,.08)';
          g.fillRect(bx, by + h - 2, w - 1, 1);
          by += h;
        }
        bx += w;
      }
    }
  }

  // The Liffey.
  for (let x = 0; x < N; x++) {
    const wob = Math.round(Math.sin(x * 0.06) * 2);
    g.fillStyle = '#6cc3ef';
    g.fillRect(x, RIVER[0] + wob, 1, RIVER[1] - RIVER[0]);
    if ((x + wob) % 7 === 0) { g.fillStyle = '#a8dcf7'; g.fillRect(x, RIVER[0] + wob + 4, 3, 1); }
  }

  // Roads.
  g.fillStyle = '#c4c7cf';
  ROADS_H.forEach((y) => g.fillRect(0, y, N, 6));
  ROADS_V.forEach((x) => g.fillRect(x, 0, 6, N));
  ROADS_V.forEach((x) => {
    g.fillStyle = '#8f939c';
    g.fillRect(x - 1, RIVER[0] - 2, 1, RIVER[1] - RIVER[0] + 4);
    g.fillRect(x + 6, RIVER[0] - 2, 1, RIVER[1] - RIVER[0] + 4);
  });
  g.fillStyle = '#ffffff';
  ROADS_H.forEach((y) => { for (let x = 0; x < N; x += 6) g.fillRect(x, y + 3, 3, 1); });
  ROADS_V.forEach((x) => { for (let y = 0; y < N; y += 6) g.fillRect(x + 3, y, 1, 3); });

  SHOPS.forEach((s) => g.drawImage(SHOP, s.x, s.y));
  return c;
})();

// Price pins are real text on top of the pixel map.
const pinLayer = document.querySelector('#pins');
const pinEls = SHOPS.map((s) => {
  const el = document.createElement('span');
  el.className = 'pin' + (s.best ? ' is-best' : '');
  el.style.left = ((s.x + 4.5) / N) * 100 + '%';
  el.style.top = (s.y / N) * 100 + '%';
  const price = document.createElement('b');
  price.textContent = s.price;
  el.append(price);
  if (s.best) {
    const tag = document.createElement('small');
    tag.className = 'pixel';
    tag.textContent = 'Cheapest';
    el.append(tag);
  }
  pinLayer.append(el);
  return el;
});

const routeLen = ROUTE.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - ROUTE[i][0], p[1] - ROUTE[i][1]), 0);
function routePoint(dist) {
  let left = dist;
  for (let i = 1; i < ROUTE.length; i++) {
    const [ax, ay] = ROUTE[i - 1];
    const [bx, by] = ROUTE[i];
    const seg = Math.hypot(bx - ax, by - ay);
    if (left <= seg) {
      const t = left / seg;
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, angle: Math.atan2(by - ay, bx - ax) };
    }
    left -= seg;
  }
  const [lx, ly] = ROUTE[ROUTE.length - 1];
  return { x: lx, y: ly, angle: 0 };
}

const demo = { p: 0, playing: !reduceMotion, inView: false, last: 0, step: -1, coins: 120 };
const tabs = [...document.querySelectorAll('.tab')];
const panels = [...document.querySelectorAll('.step')];
const stepBar = document.querySelector('#step-progress');
const hudCoins = document.querySelector('#hud-coins');
const coinPop = document.querySelector('#coin-pop');
const playBtn = document.querySelector('#play');
const playLabel = document.querySelector('#play-label');

function renderMap() {
  const step = Math.min(STEPS - 1, Math.floor(demo.p * STEPS));
  const t = demo.p * STEPS - step;
  mg.drawImage(mapBase, 0, 0);

  // Route to the chosen shop.
  let drive = 0;
  if (step === 3) {
    drive = Math.min(1, t / 0.6);
    mg.fillStyle = '#ffcc00';
    for (let d = 0; d <= routeLen; d += 3) {
      const pt = routePoint(d);
      mg.fillRect(Math.round(pt.x) - 1, Math.round(pt.y) - 1, 2, 2);
    }
  }

  // You (the kart), with a blinking locator ring while we find you.
  const k = routePoint(drive * routeLen);
  const heading = step === 3 ? k.angle : -Math.PI / 2;
  if (step === 0 && Math.floor(t * 8) % 2 === 0) {
    mg.fillStyle = '#0a84ff';
    const r = 9;
    mg.fillRect(Math.round(k.x) - r, Math.round(k.y) - r, r * 2, 2);
    mg.fillRect(Math.round(k.x) - r, Math.round(k.y) + r - 2, r * 2, 2);
    mg.fillRect(Math.round(k.x) - r, Math.round(k.y) - r, 2, r * 2);
    mg.fillRect(Math.round(k.x) + r - 2, Math.round(k.y) - r, 2, r * 2);
  }
  mg.save();
  mg.translate(Math.round(k.x), Math.round(k.y));
  mg.rotate(heading);
  mg.drawImage(KART_TOP, -6, -5);
  mg.restore();

  // Pins and coins follow the step.
  pinEls.forEach((el, i) => {
    el.classList.toggle('is-shown', step >= 1);
    el.classList.toggle('is-priced', step >= 2);
    el.classList.toggle('is-chosen', step === 3 && SHOPS[i].best);
    el.classList.toggle('is-faded', step === 3 && !SHOPS[i].best);
  });
  const arrived = step === 3 && drive >= 1;
  if (hudCoins) hudCoins.textContent = arrived ? demo.coins + 10 : demo.coins;
  if (coinPop) coinPop.classList.toggle('is-on', arrived);

  if (stepBar) stepBar.style.transform = `scaleX(${t.toFixed(3)})`;
  if (step !== demo.step) {
    demo.step = step;
    tabs.forEach((tab, i) => {
      const on = i === step;
      tab.classList.toggle('is-on', on);
      tab.classList.toggle('is-done', i < step);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach((el, i) => { el.hidden = i !== step; });
  }
}

function demoLoop(now) {
  const dt = demo.last ? now - demo.last : 0;
  demo.last = now;
  if (demo.playing) {
    demo.p += dt / (STEP_MS * STEPS);
    if (demo.p >= 1) demo.p -= 1;
  }
  try { renderMap(); } catch (err) { console.error(err); }
  if (demo.inView && demo.playing) requestAnimationFrame(demoLoop);
  else demo.last = 0;
}
function kickDemo() { demo.last = 0; requestAnimationFrame(demoLoop); }

function jumpTo(step) {
  demo.p = step / STEPS + 0.0001;
  if (!demo.playing || !demo.inView) renderMap();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => jumpTo(i));
  tab.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = (i + (e.key === 'ArrowRight' ? 1 : STEPS - 1)) % STEPS;
    jumpTo(next);
    tabs[next].focus();
  });
});

function setPlaying(on) {
  demo.playing = on;
  playBtn.setAttribute('aria-pressed', String(!on));
  playLabel.textContent = on ? 'Pause' : 'Play';
  if (on && demo.inView) kickDemo();
}
playBtn.addEventListener('click', () => setPlaying(!demo.playing));
setPlaying(demo.playing);

new IntersectionObserver((entries) => {
  const was = demo.inView;
  demo.inView = entries[0].isIntersecting;
  if (demo.inView && !was && demo.playing) kickDemo();
}, { threshold: 0.25 }).observe(document.querySelector('.screen'));

renderMap();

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

// Tiny pixel-art sprites, drawn once into data URLs (same set as the landing page).
const BASE = {
  K: '#1d1d1f', G: '#55575f', R: '#ff3b30', D: '#b8231b', L: '#ff8a80',
  Y: '#ffcc00', O: '#c98d00', W: '#ffffff', S: '#9a9ca5', E: '#2a2c32',
  B: '#d4eeff', T: '#237a3a', U: '#2f9a49', V: '#46b85e', A: '#8fd3ff', H: '#c7c9d1',
};

function draw(rows, palette = {}) {
  const pal = { ...BASE, ...palette };
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    g.fillStyle = pal[ch];
    g.fillRect(x, y, 1, 1);
  }));
  return c.toDataURL();
}

const SHOP_ROWS = [
  'RWRWRWRWR',
  'RWRWRWRWR',
  'KKKKKKKKK',
  'KHHHHHHHK',
  'KHAAHKKHK',
  'KHAAHKYHK',
  'KHHHHKHHK',
  'KKKKKKKKK',
];
const COIN_ROWS = ['..OOO..', '.OYYYO.', 'OYWYYYO', 'OYWYYYO', 'OYYYYYO', '.OYYYO.', '..OOO..'];
const CLOUD_ROWS = [
  '......WWWW..........',
  '....WWWWWWWW..WWW...',
  '..WWWWWWWWWWWWWWWWW.',
  '.WWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWW',
  'WWWWWWWWWWWWWWWWWWWW',
  '.BBBBBBBBBBBBBBBBBB.',
  '...BBBBBBB..BBBBB...',
];
const SEARCH_ROWS = ['..KKKK...', '.KAAAAK..', 'KAWAAAAK.', 'KAAAAAAK.', 'KAAAAAAK.', '.KAAAAK..', '..KKKKKK.', '......KKK', '.......KK'];
const PIN_ROWS = ['..KKKKK..', '.KRRRRRK.', 'KRRWWWRRK', 'KRRWWWRRK', 'KRRWWWRRK', '.KRRRRRK.', '.KRRRRRK.', '..KRRRK..', '...KRK...', '....K....'];
const GIFT_ROWS = ['..KK.KK..', '.KYYKYYK.', 'KKKKKKKKK', 'KRRRYRRRK', 'KKKKKKKKK', '.KRRYRRK.', '.KRRYRRK.', '.KRRYRRK.', '.KKKKKKK.'];

const shopCache = new Map();
export function shopSprite(facade = '#c7c9d1') {
  if (!shopCache.has(facade)) shopCache.set(facade, draw(SHOP_ROWS, { H: facade }));
  return shopCache.get(facade);
}

let lazy;
function sprites() {
  if (!lazy) {
    lazy = {
      coin: draw(COIN_ROWS),
      cloud: draw(CLOUD_ROWS),
      search: draw(SEARCH_ROWS),
      pin: draw(PIN_ROWS),
      gift: draw(GIFT_ROWS),
    };
  }
  return lazy;
}
export const sprite = (name) => sprites()[name];

export const FACADES = {
  electronics: '#8fc1ff', homeware: '#f5b58f', watches: '#f6d36b', clothes: '#f4a3b5', shoes: '#c9b2f0',
  sports: '#9fe0a9', beauty: '#ffc2dd', toys: '#ffe27a', books: '#c6a8e8', gift: '#ffb3a7',
  supermarket: '#a7e3a1', bakery: '#f3cf99', cafe: '#d8b89a', florist: '#b6e39a', hardware: '#c7c9d1',
  bicycle: '#a8dcf7', butcher: '#f19a91', optician: '#b9d9f3', antiques: '#e0c9a6',
};

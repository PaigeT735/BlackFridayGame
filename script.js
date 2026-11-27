const stores = [
  { name: 'Market Lane Goods', meta: 'Independent shop · 0.8 km away', price: '€19.99' },
  { name: 'Northside Supply Co.', meta: 'Local favourite · 1.6 km away', price: '€24.50' },
  { name: 'Corner Shop', meta: 'Neighbourhood store · 2.4 km away', price: '€32.00' },
];

const form = document.querySelector('#search-form');
const input = document.querySelector('#product-search');
const panel = document.querySelector('#results-panel');
const results = document.querySelector('#store-results');
const resultQuery = document.querySelector('#result-query');

function renderResults(query) {
  const cleanQuery = query.trim() || 'local finds';
  resultQuery.textContent = cleanQuery.replace(/^i need (a|an|some) /i, '');
  results.replaceChildren();

  stores.forEach((store, index) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'store-result';
    row.setAttribute('aria-pressed', 'false');

    const rank = document.createElement('span');
    rank.className = 'store-rank';
    rank.textContent = String(index + 1).padStart(2, '0');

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
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

const lapSections = [...document.querySelectorAll('[data-lap]')];
const hud = document.querySelector('#scroll-hud');
const hudCurrent = document.querySelector('#hud-current');
const hudName = document.querySelector('#hud-name');
const hudProgress = document.querySelector('#hud-progress');
const railProgress = document.querySelector('#rail-progress');
const railStops = [...document.querySelectorAll('[data-target-lap]')];
const topbarProgress = document.querySelector('#topbar-progress');

function setLap(section) {
  const lap = Number(section.dataset.lap);
  const finalLap = lapSections.length - 1;
  const pct = (lap / finalLap) * 100;
  hudCurrent.textContent = String(lap + 1).padStart(2, '0');
  hudName.textContent = section.dataset.lapLabel;
  hudProgress.style.width = pct + '%';
  railProgress.style.height = Math.min(100, Math.max(0, ((lap - 2) / 3) * 100)) + '%';
  railStops.forEach((stop) => {
    const active = Number(stop.dataset.targetLap) === lap;
    stop.classList.toggle('is-current', active);
    if (active) stop.setAttribute('aria-current', 'step');
    else stop.removeAttribute('aria-current');
  });
}

if ('IntersectionObserver' in window) {
  const lapObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting);
    if (visible.length) {
      visible.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      setLap(visible[0].target);
    }
  }, { rootMargin: '-22% 0px -58% 0px', threshold: [0, .15, .35, .6] });

  lapSections.forEach((section) => lapObserver.observe(section));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -7% 0px', threshold: .08 });

  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

function updateScrollChrome() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 0;
  topbarProgress.style.width = (progress * 100) + '%';
  hud.classList.toggle('is-visible', window.scrollY > 260);
}
window.addEventListener('scroll', updateScrollChrome, { passive: true });
window.addEventListener('resize', updateScrollChrome);
updateScrollChrome();

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');
menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open menu' : 'Close menu');
  mainNav.classList.toggle('is-open', !expanded);
});
mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  });
});


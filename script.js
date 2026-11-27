const sampleStores = [
  { name: 'Market Lane Goods', distance: '0.8 KM AWAY', detail: 'Independent · City Centre', price: '€19.99' },
  { name: 'Northside Supply Co.', distance: '1.6 KM AWAY', detail: 'Local favourite · Open today', price: '€24.50' },
  { name: 'The Corner Shop', distance: '2.4 KM AWAY', detail: 'Neighbourhood store · Open today', price: '€32.00' },
];

const form = document.querySelector('#search-form');
const searchInput = document.querySelector('#product-search');
const resultsPanel = document.querySelector('#results-panel');
const resultQuery = document.querySelector('#result-query');
const storeResults = document.querySelector('#store-results');

function showDemoResults(query) {
  const cleanQuery = query.trim() || 'local finds';
  resultQuery.textContent = cleanQuery.replace(/^i need (a|an|some) /i, '');
  storeResults.innerHTML = sampleStores.map((store, index) => `
    <article class="store-result">
      <span class="store-distance">${store.distance}${index === 0 ? ' · BEST LAP' : ''}</span>
      <h4>${store.name}</h4><p>${store.detail}</p>
      <div class="store-price"><b>${store.price}</b><span>DEMO PRICE</span></div>
    </article>
  `).join('');
  resultsPanel.hidden = false;
  resultsPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  showDemoResults(searchInput.value);
});

document.querySelectorAll('[data-query]').forEach((button) => {
  button.addEventListener('click', () => {
    searchInput.value = button.dataset.query;
    showDemoResults(searchInput.value);
  });
});

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  mainNav.classList.toggle('is-open', !isOpen);
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  });
});

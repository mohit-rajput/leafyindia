import { matchesSearch } from './i18n-hi.js';

export function setupCollection({ name, products, categories, filterProducts, enquiryUrl, imageFolder, referencePhotos = false }) {
  const grid = document.querySelector('[data-collection-grid]');
  const search = document.querySelector('[data-collection-search]');
  const filters = document.querySelector('[data-collection-filters]');
  const count = document.querySelector('[data-collection-count]');
  let category = 'all';
  filters.innerHTML = categories.map(item => `<button class="filter${item.id === 'all' ? ' active' : ''}" data-category-id="${item.id}" aria-pressed="${item.id === 'all'}">${item.name}</button>`).join('');

  function render() {
    const matches = filterProducts(category).filter(product => matchesSearch(search.value, product.name, product.description));
    count.textContent = `${matches.length} of ${products.length} products`;
    grid.innerHTML = matches.length ? matches.map(product => `
      <article class="pulse-card">
        <a class="pulse-card-image" href="${enquiryUrl(product.id)}" target="_blank" rel="noopener noreferrer" aria-label="Enquire with Leafy India about ${product.name}">
          <img src="/assets/${imageFolder}/${product.image}" alt="${referencePhotos ? 'Illustrative reference photograph of' : 'Leafy India collection:'} ${product.name}" width="540" height="420" loading="lazy">
          <span class="pulse-brand-tag">LEAFY INDIA</span>
        </a>
        <div class="pulse-card-copy"><p class="eyebrow">${categories.find(item => item.id === product.category).name}</p><h3><a href="/products/${name}/${product.id}">${product.name}</a></h3><p>${product.description}</p><a class="text-link" href="/products/${name}/${product.id}">View product details &#8599;</a><a class="text-link" href="${enquiryUrl(product.id)}" target="_blank" rel="noopener noreferrer">Enquire about ${product.name} <span aria-hidden="true">&#8599;</span></a></div>
      </article>`).join('') : `<div class="pulse-empty"><h3>No matching ${name}.</h3><p>Try a different search or explore all varieties.</p><button class="button button-dark" data-collection-reset>Show all ${name}</button></div>`;
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-category-id]');
    if (!button) return;
    category = button.dataset.categoryId;
    filters.querySelectorAll('button').forEach(item => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    render();
  });
  search.addEventListener('input', render);
  grid.addEventListener('click', event => {
    if (!event.target.closest('[data-collection-reset]')) return;
    search.value = '';
    filters.querySelector('[data-category-id="all"]').click();
    search.focus();
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
  render();
}

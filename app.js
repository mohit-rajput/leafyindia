import { products, filterProducts, validateEnquiry, enquiryUrl } from './catalog.js';
import { closeMenu } from './navigation.js';
import { matchesSearch } from './i18n-hi.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const bestsellerTag = product => product.bestseller ? '<span class="bestseller-tag"><span aria-hidden="true">★</span> Top seller</span>' : '';
const photoAlt = product => product.photo ? product.photo.alt : `${product.name}: actual product photo pending`;
const photoStatus = product => product.photo ? (product.photo.providedByOwner ? 'Image supplied by Leafy India' : product.photo.illustrative ? 'Illustrative reference photo' : 'Reference photo') : 'Product photo pending';
function photoCredit(product) {
  if (!product.photo) return '<p class="photo-credit">A verified photograph of this Chura variety is not yet available. No substitute grade is shown.</p>';
  if (product.photo.providedByOwner) return '<p class="photo-credit">Image supplied by Leafy India.</p>';
  const provenance = product.photo.illustrative
    ? 'Selected for a similar saffron appearance only; it does not verify this product\'s Chura grade or geographical origin.'
    : 'The source identifies the variety, not Leafy India\'s premium grading.';
  return `<p class="photo-credit">Reference photo: <a href="${product.photo.source}" target="_blank" rel="noopener noreferrer">${product.photo.title}</a> by ${product.photo.author}, <a href="${product.photo.licenseUrl || 'https://creativecommons.org/licenses/by-sa/4.0/'}" target="_blank" rel="noopener noreferrer">${product.photo.license || 'CC BY-SA 4.0'}</a>. Resized for display; no retouching. Not a photograph of Leafy India stock or packaging. ${provenance}</p>`;
}
let bag = [];
let toastTimer;

function notify(message, error = false) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.toggle('error', error);
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), error ? 7000 : 3200);
}

try {
  const saved = localStorage.getItem('leafy-enquiry');
  if (saved) {
    const parsed = JSON.parse(saved);
    if (!validateEnquiry(parsed)) throw new Error('The saved enquiry has an invalid format.');
    bag = parsed;
  }
} catch (error) {
  console.error('Unable to restore the Leafy enquiry bag:', error);
  notify('Your saved bag could not be loaded. Please add your favourites again.', true);
}

function saveBag() {
  try {
    localStorage.setItem('leafy-enquiry', JSON.stringify(bag));
  } catch (error) {
    console.error('Unable to save the Leafy enquiry bag:', error);
    notify('Your bag is available now, but could not be saved for your next visit.', true);
  }
}

function renderProducts(category = 'all') {
  $('#product-grid').innerHTML = filterProducts(category).map(product => `
    <article class="product-card">
      <button class="product-image-button" data-product="${product.id}" aria-label="View ${product.name}">
        <img class="catalog-photo" src="assets/${product.image}" alt="${photoAlt(product)}" width="540" height="540" loading="lazy">
        ${bestsellerTag(product)}
        <span class="product-badge">${product.label}</span>
        <span class="product-quick" aria-hidden="true">&#8599;</span>
      </button>
      <div class="product-info"><div><h3><button class="product-title" data-product="${product.id}">${product.name}</button></h3><p>${product.note}</p></div>
      <button class="add-button" data-add="${product.id}" aria-label="Add ${product.name} to enquiry bag">${icon('bag')}</button></div>
      <span class="product-photo-status">${photoStatus(product)}</span>
      <a class="text-link product-page-link" href="/products/saffron/${product.id}">View product details &#8599;</a>
    </article>`).join('');
}

function renderBag() {
  const count = bag.reduce((total, item) => total + item.quantity, 0);
  $('#bag-count').textContent = count;
  $('#bag-open').setAttribute('aria-label', `Open enquiry bag, ${count} items`);
  $('#bag-items').innerHTML = bag.length ? bag.map(item => {
    const product = products.find(product => product.id === item.id);
    return `<article class="bag-item"><img class="catalog-photo" src="assets/${product.image}" alt="${photoAlt(product)}" width="78" height="90"><div class="bag-item-info"><h3>${product.name}</h3><span class="product-photo-status">${photoStatus(product)}</span><div class="quantity-control"><button data-quantity="${item.id}" data-change="-1" aria-label="Decrease ${product.name} quantity" ${item.quantity === 1 ? 'disabled' : ''}>-</button><span aria-label="Quantity">${item.quantity}</span><button data-quantity="${item.id}" data-change="1" aria-label="Increase ${product.name} quantity" ${item.quantity === 99 ? 'disabled' : ''}>+</button><button class="remove-item" data-remove="${item.id}" aria-label="Remove ${product.name}">Remove</button></div></div></article>`;
  }).join('') : `<div class="bag-empty">${icon('bag')}<h3>A little room for red gold.</h3><p>Your bag is waiting for something extraordinary.<br>Explore our collection to find your favourites.</p><button class="button button-red" id="bag-browse">Explore the collection ${icon('arrow')}</button></div>`;
  $('#bag-summary').innerHTML = bag.length ? `<div class="bag-footer"><a class="button button-dark" href="${enquiryUrl(bag)}" target="_blank" rel="noopener noreferrer">Enquire on WhatsApp ${icon('chat')}</a><p>Our team will confirm pack sizes, pricing, availability,<br>and delivery before you place an order. No payment is taken here.</p></div>` : '';
}

function addToBag(id) {
  const product = products.find(product => product.id === id);
  const existing = bag.find(item => item.id === id);
  if (existing && existing.quantity >= 99) {
    notify('For larger quantities, please contact our team directly.', true);
    return;
  }
  if (existing) existing.quantity += 1;
  else bag.push({ id, quantity: 1 });
  notify(`${product.name} added to your enquiry bag.`);
  const productStatus = $('#product-status');
  if (productStatus) productStatus.textContent = `${product.name} added to your enquiry bag.`;
  saveBag();
  renderBag();
}

function showProduct(id) {
  const product = products.find(product => product.id === id);
  $('#product-detail').innerHTML = `<img class="catalog-photo" src="assets/${product.image}" alt="${photoAlt(product)}" width="540" height="540"><div class="detail-copy">${bestsellerTag(product)}<p class="eyebrow">${product.label}</p><h2 id="product-dialog-title">${product.name}</h2><p>${product.description}</p>${photoCredit(product)}<p class="detail-note">Ask our team about available pack sizes, current prices, and delivery options.</p><button class="button button-red" data-add="${product.id}">Add to enquiry bag ${icon('bag')}</button><p id="product-status" role="status" aria-live="polite"></p><a class="button" href="${enquiryUrl([{ id: product.id, quantity: 1 }])}" target="_blank" rel="noopener noreferrer">Ask us on WhatsApp ${icon('arrow')}</a></div>`;
  if ($('#search-dialog').open) $('#search-dialog').close();
  $('#product-dialog').showModal();
}

function renderSearch() {
  const matches = filterProducts('all').filter(product => matchesSearch($('#search-input').value, product.name, product.description));
  $('#search-results').innerHTML = matches.length ? matches.map(product => `<button class="search-result" data-product="${product.id}"><img class="catalog-photo" src="assets/${product.image}" alt="${photoAlt(product)}" width="65" height="65"><span>${product.name}<small class="product-photo-status">${photoStatus(product)}</small></span>${icon('arrow')}</button>`).join('') : '<p class="empty-results">No saffron found. Try "Kashmiri", "Nigeen", or "Chura".</p>';
}

document.addEventListener('click', event => {
  const productButton = event.target.closest('[data-product]');
  const addButton = event.target.closest('[data-add]');
  const removeButton = event.target.closest('[data-remove]');
  const quantityButton = event.target.closest('[data-quantity]');
  const filter = event.target.closest('[data-category]');
  if (productButton) showProduct(productButton.dataset.product);
  if (addButton) addToBag(addButton.dataset.add);
  if (removeButton) {
    const name = products.find(product => product.id === removeButton.dataset.remove).name;
    bag = bag.filter(item => item.id !== removeButton.dataset.remove);
    saveBag();
    renderBag();
    notify(`${name} removed from your bag.`);
    const nextButton = $('#bag-items button');
    if (nextButton) nextButton.focus();
  }
  if (quantityButton) {
    const id = quantityButton.dataset.quantity;
    const change = Number(quantityButton.dataset.change);
    const item = bag.find(item => item.id === id);
    item.quantity = Math.max(1, Math.min(99, item.quantity + change));
    saveBag();
    renderBag();
    const replacement = $(`[data-quantity="${id}"][data-change="${change}"]`);
    const alternate = $(`[data-quantity="${id}"][data-change="${-change}"]`);
    (replacement.disabled ? alternate : replacement).focus();
  }
  if (filter) {
    document.querySelectorAll('.filter').forEach(button => {
      button.classList.toggle('active', button === filter);
      button.setAttribute('aria-pressed', String(button === filter));
    });
    renderProducts(filter.dataset.category);
  }
  if (event.target.closest('.dialog-close')) event.target.closest('dialog').close();
  if (event.target.closest('#bag-browse')) {
    $('#bag-dialog').close();
    $('#collection').scrollIntoView({ behavior: 'smooth' });
  }
});

document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
});

$('#bag-open').addEventListener('click', () => $('#bag-dialog').showModal());
$('#search-open').addEventListener('click', () => {
  renderSearch();
  $('#search-dialog').showModal();
  $('#search-input').focus();
});
$('#search-input').addEventListener('input', renderSearch);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const openDialog = $('dialog[open]');
    if (openDialog) {
      event.preventDefault();
      openDialog.close();
    }
    closeMenu();
  }
});

$('#contact-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const message = `Name: ${data.get('name').trim()}\nPhone: ${data.get('phone').trim()}${data.get('email').trim() ? `\nEmail: ${data.get('email').trim()}` : ''}\n\n${data.get('message').trim()}`;
  if (!data.get('name').trim() || !data.get('message').trim()) {
    notify('Please enter your name and a message, not just spaces.', true);
    return;
  }
  window.location.assign(enquiryUrl([], message));
});

$('#year').textContent = new Date().getFullYear();

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const journey = $('#journey');
if (journey && 'IntersectionObserver' in window && !prefersReducedMotion) {
  journey.classList.add('is-animated');
  const journeyObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    journey.classList.add('is-visible');
    journeyObserver.disconnect();
  }, { threshold: 0.2 });
  journeyObserver.observe(journey);
}

const saffronJourney = $('#saffron-journey');
if (saffronJourney && 'IntersectionObserver' in window && !prefersReducedMotion) {
  const timeline = saffronJourney.querySelector('.sjc-timeline');
  saffronJourney.classList.add('is-animated');
  const chapterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      chapterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.3 });
  saffronJourney.querySelectorAll('.sjc-chapter').forEach(chapter => chapterObserver.observe(chapter));
  let progressFrame = 0;
  const updateThread = () => {
    progressFrame = 0;
    const bounds = timeline.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - bounds.top) / bounds.height));
    timeline.style.setProperty('--sjc-progress', progress.toFixed(4));
  };
  const queueThreadUpdate = () => { if (!progressFrame) progressFrame = requestAnimationFrame(updateThread); };
  window.addEventListener('scroll', queueThreadUpdate, { passive: true });
  window.addEventListener('resize', queueThreadUpdate);
  updateThread();
}

renderProducts();
renderBag();

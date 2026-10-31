import { products, enquiryUrl } from './catalog.js';
import { pulses, pulseEnquiryUrl } from './pulses-catalog.js';
import { hingProducts, hingEnquiryUrl } from './hing-catalog.js';

export const siteUrl = 'https://www.leafy-india.com';
export const collections = [
  { id: 'saffron', name: 'Saffron', path: '/', anchor: '/#collection', products, imageFolder: '', enquiry: product => enquiryUrl([{ id: product.id, quantity: 1 }]), title: 'Saffron, Pulses & Hing in Jaipur | Leafy India', description: 'Explore 9 saffron varieties, 21 pulses, and 4 hing forms from Leafy India, Jaipur. Discover our packaging and enquire about pack sizes, pricing, and delivery.' },
  { id: 'pulses', name: 'Pulses', path: '/pulses', anchor: '/pulses#pulse-collection', products: pulses, imageFolder: 'pulses/', enquiry: product => pulseEnquiryUrl(product.id), title: 'Pulses & Dals: Moong, Chana, Rajma & More | Leafy India', description: 'Browse 21 pulses and dals from Leafy India, Jaipur, including moong, chana, rajma, masoor, and urad. Enquire about grades, pack sizes, prices, and delivery.' },
  { id: 'hing', name: 'Hing', path: '/hing', anchor: '/hing#hing-collection', products: hingProducts, imageFolder: 'hing/', enquiry: product => hingEnquiryUrl(product.id), title: 'Hing & Asafoetida: Powder, Granules & Resin | Leafy India', description: 'Explore hing powder, hing granules, raw hing, and asafoetida oleoresin from Leafy India, Jaipur. Ask about ingredients, suitability, pack sizes, and pricing.' }
];

function productDescription(product) {
  const description = `Explore ${product.name} from Leafy India, Jaipur. ${product.note || product.description} Ask about packs, prices, and delivery.`;
  return description.length <= 160 ? description : `${description.slice(0, 157).replace(/\s+\S*$/, '')}...`;
}

export const seoProducts = collections.flatMap(collection => collection.products.map(product => ({
  ...product,
  collection,
  path: `/products/${collection.id}/${product.id}`,
  imagePath: `/assets/${collection.imageFolder}${product.image}`,
  title: `${product.name} | ${collection.name} | Leafy India`,
  metaDescription: productDescription(product)
})));

export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const organization = {
  '@type': 'Organization', '@id': `${siteUrl}/#organization`, name: 'Leafy India', url: `${siteUrl}/`,
  logo: `${siteUrl}/assets/logo.png`, telephone: '+91 81049 79038', email: 'theleafyco.india@gmail.com',
  address: { '@type': 'PostalAddress', streetAddress: 'A-136, V.K.I.A', addressLocality: 'Jaipur', addressRegion: 'Rajasthan', postalCode: '302013', addressCountry: 'IN' }
};

function metadata({ title, description, path, image, type = 'website', graph }) {
  const url = `${siteUrl}${path}`;
  return `<title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta property="og:locale" content="en_IN">
  <meta property="og:site_name" content="Leafy India">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${siteUrl}${image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${siteUrl}${image}">
  ${jsonLd({ '@context': 'https://schema.org', '@graph': [organization, ...graph] })}`;
}

function imageAlt(product) {
  return product.photo ? product.photo.alt : `${product.collection.name === 'Hing' ? 'Illustrative reference photograph of' : 'Leafy India collection:'} ${product.name}`;
}

// Static hosts such as GitHub Pages serve the site from a sub-folder, so pages link with relative paths.
export function relativeHref(path, base = '') {
  const [route, hash = ''] = path.replace(/^\//, '').split('#');
  const fragment = hash ? `#${hash}` : '';
  const file = route === 'pulses' || route === 'hing' ? `${route}.html` : route;
  return file ? base + file + fragment : (base || './') + fragment;
}
const relativeLinks = (html, base = '') => html.replace(/(href|src)="\/(?!\/)([^"]*)"/g, (_, attribute, path) => `${attribute}="${relativeHref(path, base)}"`);

export function renderCollectionCards(collection) {
  return relativeLinks(seoProducts.filter(product => product.collection === collection).map(product => `
    <article class="${collection.id === 'saffron' ? 'product-card' : 'pulse-card'}">
      <a class="pulse-card-image" href="${product.path}"><img src="${product.imagePath}" alt="${escapeHtml(imageAlt(product))}" width="540" height="420" loading="lazy">${product.bestseller ? '<span class="bestseller-tag"><span aria-hidden="true">★</span> Top seller</span>' : ''}</a>
      <div class="pulse-card-copy"><h3><a href="${product.path}">${escapeHtml(product.name)}</a></h3><p>${escapeHtml(product.description)}</p><a class="text-link" href="${product.path}">View product details &#8599;</a></div>
    </article>`).join(''));
}

export function renderCollectionSeo(html, collection) {
  const listed = seoProducts.filter(product => product.collection === collection);
  const pageUrl = `${siteUrl}${collection.path}`;
  const graph = [
    { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: `${siteUrl}/`, name: 'Leafy India', publisher: { '@id': organization['@id'] } },
    { '@type': 'CollectionPage', '@id': `${pageUrl}#webpage`, url: pageUrl, name: collection.title, description: collection.description, isPartOf: { '@id': `${siteUrl}/#website` }, mainEntity: { '@id': `${pageUrl}#products` } },
    { '@type': 'ItemList', '@id': `${pageUrl}#products`, name: `${collection.name} collection`, numberOfItems: listed.length, itemListElement: listed.map((product, index) => ({ '@type': 'ListItem', position: index + 1, name: product.name, url: `${siteUrl}${product.path}` })) }
  ];
  const head = metadata({ title: collection.title, description: collection.description, path: collection.path, image: listed[0].imagePath, graph });
  return html.replace(/<title>[\s\S]*?<\/title>/, head)
    .replace(/  <meta name="description"[^>]*>\n/, '')
    .replace(collection.id === 'saffron' ? '<div id="product-grid" class="product-grid"></div>' : /<div[^>]*class="pulse-grid"[^>]*><\/div>/,
      `<div ${collection.id === 'saffron' ? 'id="product-grid" class="product-grid"' : `id="${collection.id === 'pulses' ? 'pulses-grid' : 'hing-grid'}" class="pulse-grid" data-collection-grid`}>${renderCollectionCards(collection)}</div>`);
}

function photoCredit(product) {
  if (!product.photo || product.photo.providedByOwner) return '';
  const photo = product.photo;
  return `<p class="photo-credit">Reference photo: <a href="${escapeHtml(photo.source)}">${escapeHtml(photo.title)}</a> by ${escapeHtml(photo.author)}, <a href="${photo.licenseUrl || 'https://creativecommons.org/licenses/by-sa/4.0/'}">${photo.license || 'CC BY-SA 4.0'}</a>. Resized for display; no retouching. Not Leafy India stock or packaging.${photo.illustrative ? ' Exact Chura grade and geographical origin are not verified.' : ''}</p>`;
}

export function renderProductPage(product) {
  const { collection } = product;
  const url = `${siteUrl}${product.path}`;
  const schema = {
    '@type': 'Product', '@id': `${url}#product`, name: product.name, description: product.description,
    image: `${siteUrl}${product.imagePath}`, url, category: collection.name, brand: { '@type': 'Brand', name: 'Leafy India' }
  };
  const breadcrumbs = {
    '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` },
      { '@type': 'ListItem', position: 2, name: collection.name, item: `${siteUrl}${collection.anchor}` },
      { '@type': 'ListItem', position: 3, name: product.name, item: url }
    ]
  };
  const related = seoProducts.filter(item => item.collection === collection && item.id !== product.id).slice(0, 3);
  return relativeLinks(`<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${metadata({ title: product.title, description: product.metaDescription, path: product.path, image: product.imagePath, graph: [schema, breadcrumbs, { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: product.title, mainEntity: { '@id': schema['@id'] }, publisher: { '@id': organization['@id'] } }] })}
<script>try{if(localStorage.getItem('leafy-language')==='hi'){document.documentElement.lang='hi';document.documentElement.classList.add('i18n-pending');setTimeout(function(){document.documentElement.classList.remove('i18n-pending')},3000)}}catch(e){}</script>
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Tiro+Devanagari+Hindi:ital@0;1&family=Mukta:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/product.css"><script type="module" src="/i18n.js"></script><script type="module" src="/navigation.js"></script></head>
<body class="product-page"><svg class="icon-library" aria-hidden="true"><symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol></svg>
<a class="skip-link" href="#main">Skip to content</a>
<div class="announcement">Leafy India &nbsp; / &nbsp; From Jaipur, with care.</div>
<header class="site-header"><a class="brand" href="/" aria-label="Leafy India home"><img src="/assets/logo.png" alt="Leafy India" width="116" height="51"></a>
<nav id="navigation" aria-label="Main navigation"><a href="/#collection">Saffron</a><a href="/pulses">Pulses</a><a href="/hing">Hing</a><a href="/#gifting">Gifting</a><a href="/#story">Our story</a><a href="#product-contact">Contact</a></nav>
<div class="header-actions"><button class="icon-button menu-button" id="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="navigation"><svg><use href="#i-menu"/></svg></button></div></header>
<main id="main" class="section-wrap section-space">
<nav class="product-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><a href="${collection.anchor}">${collection.name}</a><span>/</span><span aria-current="page">${escapeHtml(product.name)}</span></nav>
<section class="product-overview" aria-labelledby="product-heading"><div><img class="product-main-photo" src="${product.imagePath}" alt="${escapeHtml(imageAlt(product))}" width="800" height="800" fetchpriority="high">${photoCredit(product)}</div>
<div>${product.bestseller ? '<span class="bestseller-tag"><span aria-hidden="true">★</span> Top seller</span>' : ''}<p class="eyebrow">LEAFY INDIA / ${collection.name.toUpperCase()}</p><h1 id="product-heading">${escapeHtml(product.name)}</h1><p class="product-description">${escapeHtml(product.description)}</p>
<h2>Pack sizes, pricing &amp; availability</h2><p>Speak directly with Leafy India about ${escapeHtml(product.name)}. Our Jaipur team will confirm the available packs, current price, and delivery options before you order. No payment is taken on this website.</p>
${collection.id === 'hing' ? '<p>Confirm the ingredients, allergens, intended use, and handling directions with our team. Resins and concentrates should not be assumed to be ready-to-use cooking powder.</p>' : ''}
<a class="button button-dark" href="${collection.enquiry(product)}" target="_blank" rel="noopener noreferrer">Enquire about ${escapeHtml(product.name)} &#8599;</a>
<a class="text-link product-back" href="${collection.anchor}">Explore all ${collection.name.toLowerCase()} &#8599;</a></div></section>
<section class="product-related" aria-labelledby="related-title"><p class="eyebrow">EXPLORE THE COLLECTION</p><h2 id="related-title">More from Leafy India</h2><div class="product-related-grid">${related.map(item => `<article><a href="${item.path}"><img src="${item.imagePath}" alt="${escapeHtml(imageAlt(item))}" width="400" height="300" loading="lazy"><h3>${escapeHtml(item.name)}</h3></a><p>${escapeHtml(item.description)}</p></article>`).join('')}</div></section>
<section id="product-contact" class="product-contact"><h2>Talk to Leafy India</h2><p>Ask our Jaipur team about ${escapeHtml(product.name)}.</p><a href="tel:+918104979038">+91 81049 79038</a><a href="mailto:theleafyco.india@gmail.com">theleafyco.india@gmail.com</a><address>A-136, V.K.I.A, Jaipur, Rajasthan 302013, India</address></section>
</main><footer><div class="footer-top section-wrap"><a class="footer-brand" href="/" aria-label="Leafy India home"><img src="/assets/logo.png" alt="Leafy India" width="116" height="51" loading="lazy"></a><p>Thoughtfully selected.<br><em>Goodness for every table.</em></p><div><a href="/#collection">Explore saffron</a><a href="/pulses">Explore pulses</a><a href="/hing">Explore hing</a></div><div class="footer-location">LEAFY INDIA, JAIPUR<br><a href="#product-contact">Contact our team</a></div></div><div class="footer-bottom section-wrap">&copy; ${new Date().getFullYear()} Leafy India. All rights reserved.</div></footer></body></html>`, '../../');
}

export function renderSitemap() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...collections.map(collection => collection.path), ...seoProducts.map(product => product.path)].map(route => `<url><loc>${siteUrl}${route}</loc></url>`).join('')}</urlset>`;
}

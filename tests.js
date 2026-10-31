import assert from 'assert';
import { access, readFile } from 'fs/promises';
import { products, filterProducts, validateEnquiry, enquiryUrl } from './catalog.js';
import { pulses, pulseCategories, filterPulses, pulseEnquiryUrl } from './pulses-catalog.js';
import { hingProducts, hingCategories, filterHing, hingEnquiryUrl } from './hing-catalog.js';
import { collections, seoProducts, escapeHtml, siteUrl, renderProductPage, renderCollectionCards } from './seo.js';
import { toHindi, matchesSearch } from './i18n-hi.js';
import { spawn } from 'child_process';
import http from 'http';
import { fileURLToPath } from 'url';

assert.strictEqual(products.length, 9);
assert.strictEqual(new Set(products.map(product => product.id)).size, 9);
assert.strictEqual(filterProducts().length, 9);
assert.strictEqual(filterProducts('strands').length, 5);
assert.strictEqual(filterProducts('powders').length, 2);
assert.strictEqual(filterProducts('cuts').length, 2);
assert.strictEqual(filterProducts('all', ' KASHMIRI ').length, 3);
assert.strictEqual(filterProducts('all', ' SARGOL ')[0].id, 'sargol-saffron');
assert.strictEqual(filterProducts('powders', 'Kashmiri')[0].id, 'kashmiri-saffron-powder');
for (const id of ['sargol-saffron', 'saffron-powder', 'kashmiri-saffron-powder']) {
  const product = products.find(item => item.id === id);
  assert(product);
  assert.strictEqual(product.image, `leafy-${id}.jpg`);
  assert(product.photo.providedByOwner);
  const items = [{ id, quantity: 2 }];
  assert(validateEnquiry(items));
  const enquiry = new URL(enquiryUrl(items));
  assert.strictEqual(enquiry.pathname, '/918104979038');
  assert(enquiry.searchParams.get('text').includes(`${product.name} (quantity: 2)`));
}
assert.strictEqual(filterProducts('cuts', 'Kashmiri')[0].id, 'kashmiri-chura');
assert.strictEqual(filterProducts('all', 'nonexistent').length, 0);
assert(validateEnquiry([]));
assert(validateEnquiry([{ id: products[0].id, quantity: 99 }]));
for (const invalid of [null, {}, [{ id: 'fake', quantity: 1 }], [{ id: products[0].id, quantity: 0 }], [{ id: products[0].id, quantity: 100 }], [{ id: products[0].id, quantity: 1.5 }], [{ id: products[0].id, quantity: '1' }], [{ id: products[0].id, quantity: 1 }, { id: products[0].id, quantity: 2 }]]) {
  assert.strictEqual(validateEnquiry(invalid), false);
  assert.throws(() => enquiryUrl(invalid));
}
const url = new URL(enquiryUrl([{ id: products[0].id, quantity: 2 }], 'Gift for A & B?'));
assert.strictEqual(url.host, 'wa.me');
assert.strictEqual(url.pathname, '/918104979038');
assert(url.searchParams.get('text').includes('Super Nigeen Premium (quantity: 2)'));
assert(url.searchParams.get('text').includes('Gift for A & B?'));
assert(url.searchParams.get('text').includes('pack sizes, prices, and delivery'));
assert.strictEqual(products.filter(product => product.photo).length, 9);
assert.strictEqual(products.filter(product => product.photo.illustrative).length, 2);
for (const product of filterProducts('cuts')) {
  assert(product.photo.illustrative, 'Chura reference photos must not claim verified variety provenance');
  assert(!product.image.endsWith('.svg'), 'Chura products must show real photos instead of placeholders');
}
assert.strictEqual(products.find(product => product.id === 'kashmiri-chura').photo.license, 'CC BY 2.0');
for (const product of products) {
  const assetUrl = new URL(`assets/${product.image}`, import.meta.url);
  await access(assetUrl);
  const image = await readFile(assetUrl);
  assert(image.length > 100, `${product.name} image must not be empty`);
  if (product.photo) {
    if (product.photo.providedByOwner) {
      if (product.id !== 'pushali') {
        if (['super-nigeen-premium', 'kashmiri-saffron'].includes(product.id)) {
          assert.strictEqual(product.image, `${product.id}.jpg`);
          assert.strictEqual(product.photo.source, 'https://www.leafy-india.com/');
        } else {
          assert.strictEqual(product.image, `leafy-${product.id}.jpg`);
        }
        assert.strictEqual(image[0], 0xff);
        assert.strictEqual(image[1], 0xd8);
        assert.strictEqual(image[image.length - 2], 0xff);
        assert.strictEqual(image[image.length - 1], 0xd9);
      } else {
        assert.strictEqual(product.id, 'pushali');
        assert.strictEqual(product.image, 'leafy-pushal.webp');
        assert.strictEqual(image.toString('ascii', 0, 4), 'RIFF');
        assert.strictEqual(image.toString('ascii', 8, 12), 'WEBP');
        assert.strictEqual(image.readUInt32LE(4) + 8, image.length);
      }
      assert(product.photo.alt.includes('supplied by Leafy India'));
      continue;
    }
    assert.strictEqual(image[0], 0xff, `${product.name} must be a JPEG`);
    assert.strictEqual(image[1], 0xd8);
    assert.strictEqual(image[image.length - 2], 0xff, `${product.name} JPEG must be completely downloaded`);
    assert.strictEqual(image[image.length - 1], 0xd9);
    assert(product.photo.source.startsWith('https://commons.wikimedia.org/wiki/File:'));
    assert(product.photo.author);
    assert(product.photo.alt.startsWith('Reference photograph'));
  } else {
    assert.strictEqual(product.category, 'cuts');
    assert.strictEqual(product.image, 'product-photo-pending.svg');
    assert(image.toString().includes('Actual product photo pending'));
  }
}
const html = await readFile(new URL('index.html', import.meta.url), 'utf8');
assert(html.includes('aria-pressed="true">All saffron</button>'), 'The All saffron filter must not show a product count');
assert(html.includes('data-category="powders"'));
assert(html.includes('id="saffron-packaging"'));
assert(html.indexOf('id="saffron-packaging"') > html.indexOf('id="product-grid"'));
assert(html.indexOf('id="saffron-packaging"') < html.indexOf('id="pulses"'));
for (const filename of ['leafy-saffron-pouches.jpg', 'leafy-saffron-jars.jpg', 'leafy-saffron-gift-bags.jpg']) {
  assert(html.includes(`src="assets/${filename}"`));
  const image = await readFile(new URL(`assets/${filename}`, import.meta.url));
  assert.strictEqual(image[0], 0xff);
  assert.strictEqual(image[1], 0xd8);
  assert.strictEqual(image[image.length - 2], 0xff);
  assert.strictEqual(image[image.length - 1], 0xd9);
}
assert(html.includes('src="assets/leafy-saffron-jars.jpg"'));
const giftingPhoto = await readFile(new URL('assets/leafy-saffron-jars.jpg', import.meta.url));
assert.strictEqual(giftingPhoto[0], 0xff);
assert.strictEqual(giftingPhoto[1], 0xd8);
assert.strictEqual(giftingPhoto[giftingPhoto.length - 2], 0xff);
assert.strictEqual(giftingPhoto[giftingPhoto.length - 1], 0xd9);
for (const section of ['collection', 'quality', 'gifting', 'story', 'contact']) {
  assert(html.includes(`id="${section}"`));
  assert(html.includes(`href="#${section}"`));
}
assert(html.includes('theleafyco.india@gmail.com'));
assert(html.includes('A-136, V.K.I.A, Jaipur'));
assert(html.indexOf('id="story"') < html.indexOf('id="saffron-journey"'));
assert(html.indexOf('id="saffron-journey"') < html.indexOf('id="journey"'));
assert.strictEqual((html.match(/class="sjc-chapter[ "]/g) || []).length, 6, 'Saffron journey must show all six chapters');
for (const [, filename] of html.matchAll(/src="assets\/saffron-journey\/([^"]+)"/g)) {
  const image = await readFile(new URL(`assets/saffron-journey/${filename}`, import.meta.url));
  assert(image.length > 1000 && image[0] === 0xff && image[1] === 0xd8, `${filename} must be a real JPEG`);
}
assert(!html.includes('id="photo-credits-list"'));
assert(!html.includes('About these photos &amp; photo credits'));
assert(html.includes('id="pulses"'));
assert(html.includes('href="pulses.html"'));
assert.strictEqual(pulses.length, 21);
assert.strictEqual(new Set(pulses.map(pulse => pulse.id)).size, 21);
assert.strictEqual(new Set(pulses.map(pulse => pulse.image)).size, 21);
assert.strictEqual(filterPulses().length, 21);
assert.strictEqual(filterPulses('moong').length, 3);
assert.strictEqual(filterPulses('rajma').length, 3);
assert.strictEqual(filterPulses('urad').length, 3);
assert.strictEqual(filterPulses('all', ' CHANA ').length, 3);
assert.strictEqual(filterPulses('moong', 'mogar')[0].id, 'moong-mogar');
assert.strictEqual(filterPulses('rajma', 'moong').length, 0);
assert.strictEqual(filterPulses('all', 'not-a-pulse').length, 0);
assert.throws(() => pulseEnquiryUrl('unknown'));
for (const category of pulseCategories.filter(item => item.id !== 'all')) {
  assert(filterPulses(category.id).length > 0, `Category ${category.id} must have products`);
}
for (const pulse of pulses) {
  assert(pulseCategories.some(category => category.id === pulse.category));
  const image = await readFile(new URL(`assets/pulses/${pulse.image}`, import.meta.url));
  assert(image.length > 100, `${pulse.name} photo must not be empty`);
  assert(!image.subarray(0, 100).toString().toLowerCase().includes('<html'), `${pulse.name} photo must not be an error page`);
  const enquiry = new URL(pulseEnquiryUrl(pulse.id));
  assert.strictEqual(enquiry.pathname, '/918104979038');
  assert(enquiry.searchParams.get('text').includes(pulse.name));
  assert(enquiry.searchParams.get('text').startsWith('Hello Leafy India!'));
  assert(enquiry.searchParams.get('text').includes('minimum order quantities'));
}
assert.strictEqual(new URL(enquiryUrl([{ id: products[0].id, quantity: 1 }])).pathname, '/918104979038', 'Saffron enquiries must keep their original destination');
const pulsesHtml = await readFile(new URL('pulses.html', import.meta.url), 'utf8');
for (const id of ['pulse-collection', 'pulse-contact', 'pulse-search', 'pulse-filters', 'pulses-grid']) {
  assert(pulsesHtml.includes(`id="${id}"`));
}
assert(pulsesHtml.includes('href="./#collection"'));
assert(pulsesHtml.includes('href="pulses.html" aria-current="page"'));
assert(pulsesHtml.includes('theleafyco.india@gmail.com'));
assert(pulsesHtml.includes('href="tel:+918104979038">+91 81049 79038'));
assert(!/9414075079|94140 75079/.test(pulsesHtml), 'Pulses must use the Leafy India contact number everywhere');
assert.strictEqual((pulsesHtml.match(/https:\/\/wa\.me\/918104979038/g) || []).length, 4);
assert(pulsesHtml.includes('Plot No. A-404'));
for (const filename of ['index.html', 'pulses.html', 'pulses.js', 'pulses-catalog.js', 'package.json']) {
  const content = await readFile(new URL(filename, import.meta.url), 'utf8');
  assert(!/\bR\.?B\.?\b|rbdaloilmill/i.test(content), `${filename} must only use Leafy India branding`);
}
assert.deepStrictEqual(hingProducts.map(product => product.id), ['hing-powder', 'hing-granules', 'raw-hing', 'asafoetida-oleoresin']);
assert.strictEqual(hingProducts.length, 4);
assert.strictEqual(new Set(hingProducts.map(product => product.id)).size, 4);
assert.strictEqual(new Set(hingProducts.map(product => product.image)).size, 4);
assert.strictEqual(filterHing().length, 4);
assert.strictEqual(filterHing('everyday').length, 2);
assert.strictEqual(filterHing('resin').length, 2);
assert(!hingCategories.some(category => category.id === 'goli'));
for (const removed of ['hing-oil', 'hing-goli']) {
  assert.throws(() => hingEnquiryUrl(removed));
}
for (const query of ['oil', 'goli']) {
  assert.strictEqual(filterHing('all', query).length, 0);
}
assert.strictEqual(filterHing('all', ' OLEORESIN ')[0].id, 'asafoetida-oleoresin');
assert.strictEqual(filterHing('everyday', 'goli').length, 0);
assert.strictEqual(filterHing('all', 'not-a-product').length, 0);
assert.throws(() => hingEnquiryUrl('unknown'));
for (const product of hingProducts) {
  assert(hingCategories.some(category => category.id === product.category));
  const image = await readFile(new URL(`assets/hing/${product.image}`, import.meta.url));
  assert(image.length > 100);
  assert.strictEqual(image[0], 0xff);
  assert.strictEqual(image[1], 0xd8);
  assert.strictEqual(image[image.length - 2], 0xff);
  assert.strictEqual(image[image.length - 1], 0xd9);
  const enquiry = new URL(hingEnquiryUrl(product.id));
  assert.strictEqual(enquiry.host, 'wa.me');
  assert.strictEqual(enquiry.pathname, '/918104979038');
  assert(enquiry.searchParams.get('text').startsWith('Hello Leafy India!'));
  assert(enquiry.searchParams.get('text').includes(product.name));
}
const hingHtml = await readFile(new URL('hing.html', import.meta.url), 'utf8');
const hingPackaging = await readFile(new URL('assets/hing/leafy-hing-packaging.jpg', import.meta.url));
assert.strictEqual(hingPackaging[0], 0xff);
assert.strictEqual(hingPackaging[1], 0xd8);
assert.strictEqual(hingPackaging[hingPackaging.length - 2], 0xff);
assert.strictEqual(hingPackaging[hingPackaging.length - 1], 0xd9);
assert(hingHtml.includes('id="hing-packaging-title"'));
for (const content of [html, hingHtml]) {
  assert(content.includes('assets/hing/leafy-hing-packaging.jpg'));
}
assert(!hingHtml.includes('class="pulse-hero-meta"'));
assert(!pulsesHtml.includes('class="pulse-hero-meta"'));
assert(hingHtml.includes('>4 products</p>'));
for (const content of [html, hingHtml]) {
  assert(!/hing oil|hing goli|\bgoli\b/i.test(content));
}
assert(hingHtml.includes('href="hing.html" aria-current="page"'));
assert(hingHtml.includes('href="pulses.html"'));
assert(hingHtml.includes('href="./#collection"'));
assert(hingHtml.includes('href="tel:+918104979038">+91 81049 79038'));
assert(hingHtml.includes('theleafyco.india@gmail.com'));
assert(hingHtml.includes('A-136, V.K.I.A, Jaipur'));
assert(hingHtml.includes('Leafy India began with a simple realisation: everyone deserves to experience saffron in its true, unadulterated form.'));
assert(hingHtml.includes('From our home in Jaipur, we bring together thoughtful sourcing and careful selection'));
assert(hingHtml.includes('not Leafy India stock or packaging'));
for (const filename of ['index.html', 'pulses.html', 'hing.html']) {
  const content = await readFile(new URL(filename, import.meta.url), 'utf8');
  assert(content.includes('href="hing.html"'));
  const headerLogo = content.match(/class="brand"[^>]*><img src="([^"]+)"/);
  const footerLogo = content.match(/class="footer-brand"[^>]*><img src="([^"]+)"/);
  assert(headerLogo && footerLogo, `${filename} must use image logos in header and footer`);
  assert.strictEqual(footerLogo[1].replace(/^\//, ''), headerLogo[1].replace(/^\//, ''));
}
for (const filename of ['hing.html', 'hing.js', 'hing-catalog.js']) {
  const content = await readFile(new URL(filename, import.meta.url), 'utf8');
  assert(!/hathras|blood pressure|asthma|3232\.jpg|A-404|R\.B\. Industries/i.test(content));
}
assert.strictEqual(seoProducts.length, 34);
assert.strictEqual(new Set(seoProducts.map(product => product.path)).size, 34);
assert.strictEqual(new Set(seoProducts.map(product => product.title)).size, 34);
assert.strictEqual(new Set(seoProducts.map(product => product.metaDescription)).size, 34);
assert.strictEqual(escapeHtml('<a title="A&B">'), '&lt;a title=&quot;A&amp;B&quot;&gt;');
for (const product of seoProducts) {
  assert(product.title.length <= 65, product.title);
  assert(product.metaDescription.length <= 160, product.metaDescription);
}

function requestPage(port, route, method = 'GET') {
  return new Promise((resolve, reject) => {
    const request = http.request({ hostname: '127.0.0.1', port, path: route, method }, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body }));
      response.on('error', reject);
    });
    request.setTimeout(5000, () => request.destroy(new Error(`Timed out loading ${route}`)));
    request.on('error', reject);
    request.end();
  });
}

// Hindi language switch: every visible English string needs a Hindi translation.
const untranslated = new Set(['Leafy India', 'Leafy', 'INDIA', 'theleafyco.india@gmail.com', 'you@example.com']);
const decodeEntities = value => value.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#8599;|&#8594;|&#8593;/g, '').replace(/&middot;/g, '·').replace(/&copy;/g, '©').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
for (const filename of ['index.html', 'pulses.html', 'hing.html']) {
  const page = await readFile(new URL(filename, import.meta.url), 'utf8');
  assert(page.includes('<script type="module" src="i18n.js"></script>'), `${filename} must load the language switch`);
  assert(page.includes("localStorage.getItem('leafy-language')==='hi'"), `${filename} must apply a saved Hindi choice before first paint`);
  assert(page.includes('family=Tiro+Devanagari+Hindi') && page.includes('family=Mukta'), `${filename} must load Devanagari fonts`);
  const body = page.slice(page.indexOf('<body')).replace(/<(script|style|svg|noscript)[\s\S]*?<\/\1>/g, '');
  const strings = [...body.matchAll(/\s(?:alt|placeholder|aria-label|title)="([^"]*)"/g)].map(match => match[1]).concat(body.split(/<[^>]+>/));
  for (const text of strings.map(value => decodeEntities(value).replace(/\s+/g, ' ').trim())) {
    if (/[A-Za-z]{2}/.test(text) && !untranslated.has(text)) assert(toHindi(text), `${filename}: missing Hindi translation for "${text}"`);
  }
}
for (const product of [...products, ...pulses, ...hingProducts]) {
  for (const text of [product.name, product.description, product.label, product.note, product.photo && product.photo.alt].filter(Boolean)) {
    assert(toHindi(text), `Missing Hindi translation for "${text}"`);
  }
}
for (const category of [...pulseCategories, ...hingCategories]) assert(toHindi(category.name), `Missing Hindi category "${category.name}"`);
assert.strictEqual(toHindi('3 of 21 products'), '21 में से 3 उत्पाद');
assert.strictEqual(toHindi('  View product details ↗ '), '  उत्पाद विवरण देखें ↗ ');
assert.strictEqual(toHindi('Kashmiri Saffron added to your enquiry bag.'), 'कश्मीरी केसर आपके पूछताछ बैग में जुड़ गया।');
assert.strictEqual(toHindi('Moong Dal | Pulses | Leafy India'), 'मूंग दाल | दालें | Leafy India');
assert.strictEqual(toHindi('An untranslated sentence'), null);
assert(matchesSearch('राजमा', 'Jammu Rajma', 'A rajma variety'));
assert(matchesSearch('rajma', 'Jammu Rajma'));
assert(!matchesSearch('हींग', 'Moong Dal', 'A kitchen classic'));
for (const product of seoProducts) {
  const page = renderProductPage(product);
  assert(page.includes('<script type="module" src="../../i18n.js"></script>') && page.includes('<div class="header-actions">'), `${product.path} must offer the language switch`);
  const dynamic = [product.title, `Speak directly with Leafy India about ${product.name}. Our Jaipur team will confirm the available packs, current price, and delivery options before you order. No payment is taken on this website.`, `Enquire about ${product.name}`, `Ask our Jaipur team about ${product.name}.`];
  dynamic.forEach(text => assert(toHindi(text), `${product.path}: missing Hindi translation for "${text}"`));
}
const serverSource = await readFile(new URL('server.js', import.meta.url), 'utf8');
assert(serverSource.includes("'i18n.js', 'i18n-hi.js'"), 'The server must publish the language files');

// Static hosting (GitHub Pages serves the site from a sub-folder): every internal link must be relative.
const rootAbsolute = /(?:href|src)="\/(?!\/)/;
for (const filename of ['index.html', 'pulses.html', 'hing.html', 'app.js', 'collection.js']) {
  const source = await readFile(new URL(filename, import.meta.url), 'utf8');
  assert(!rootAbsolute.test(source) && !/(?:href|src)="\$\{?\/|`\/(?:assets|products)\//.test(source), `${filename} must use relative links so it works from a sub-folder`);
}
const { staticProductFile } = await import('./build-static.js');
for (const product of seoProducts) {
  const page = renderProductPage(product);
  assert(!rootAbsolute.test(page), `${product.path} must use relative links`);
  assert(page.includes('href="../../styles.css"') && page.includes('href="../../pulses.html"'), `${product.path} must link two folders up to the site root`);
  const built = await readFile(new URL(`products/${staticProductFile(product)}`, import.meta.url), 'utf8').catch(() => null);
  assert.strictEqual(built, page, `products/${staticProductFile(product)} is missing or out of date: run npm run build`);
}
for (const collection of collections) assert(!rootAbsolute.test(renderCollectionCards(collection)), `${collection.name} cards must use relative links`);

const preview = spawn(process.execPath, ['server.js'], { cwd: fileURLToPath(new URL('.', import.meta.url)), env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'pipe'] });
try {
  const port = await new Promise((resolve, reject) => {
    let output = '';
    let errors = '';
    const timer = setTimeout(() => reject(new Error(`SEO test server startup timed out: ${errors}`)), 5000);
    preview.stderr.on('data', chunk => { errors += chunk; });
    preview.once('error', error => { clearTimeout(timer); reject(error); });
    preview.once('exit', code => { clearTimeout(timer); reject(new Error(`SEO test server exited ${code}: ${errors}`)); });
    preview.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/localhost:(\d+)/);
      if (match) { clearTimeout(timer); resolve(Number(match[1])); }
    });
  });
  for (const collection of collections) {
    const response = await requestPage(port, collection.path);
    assert.strictEqual(response.status, 200);
    assert(response.body.includes(`<link rel="canonical" href="${siteUrl}${collection.path}">`));
    assert.strictEqual((response.body.match(/<meta name="description"/g) || []).length, 1);
    assert.strictEqual((response.body.match(/<title>/g) || []).length, 1);
    assert(response.body.includes('property="og:image"'));
    assert(response.body.includes('name="twitter:card"'));
    const graph = JSON.parse(response.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const list = graph.find(item => item['@type'] === 'ItemList');
    assert.strictEqual(list.numberOfItems, collection.products.length);
    assert.strictEqual(list.itemListElement.length, collection.products.length);
    for (const product of seoProducts.filter(item => item.collection === collection)) {
      assert(response.body.includes(`href="${product.path.slice(1)}"`), `Product must be linked without JavaScript: ${product.id}`);
      assert(response.body.includes(escapeHtml(product.description)));
    }
  }
  await Promise.all(seoProducts.map(async product => {
    const response = await requestPage(port, product.path);
    assert.strictEqual(response.status, 200, product.path);
    assert(response.headers['content-type'].startsWith('text/html'));
    assert(response.body.includes(`<h1 id="product-heading">${escapeHtml(product.name)}</h1>`));
    assert.strictEqual((response.body.match(/<h1\b/g) || []).length, 1);
    assert(response.body.includes(`<title>${escapeHtml(product.title)}</title>`));
    assert(response.body.includes(`<link rel="canonical" href="${siteUrl}${product.path}">`));
    assert(response.body.includes(`content="${escapeHtml(product.metaDescription)}"`));
    assert(response.body.includes('name="robots" content="index, follow'));
    assert(response.body.includes('name="twitter:card"'));
    assert(response.body.includes('property="og:image"'));
    const graph = JSON.parse(response.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
    const schema = graph.find(item => item['@type'] === 'Product');
    assert.strictEqual(schema.name, product.name);
    assert.strictEqual(schema.url, `${siteUrl}${product.path}`);
    assert.strictEqual(schema.image, `${siteUrl}${product.imagePath}`);
    assert.strictEqual(schema.description, product.description);
    for (const unsupported of ['offers', 'aggregateRating', 'review', 'gtin', 'sku']) assert(!(unsupported in schema));
    assert.strictEqual(graph.find(item => item['@type'] === 'BreadcrumbList').itemListElement.length, 3);
    const image = await requestPage(port, product.imagePath, 'HEAD');
    assert.strictEqual(image.status, 200, product.imagePath);
    assert(response.body.includes('https://wa.me/918104979038?text='));
    const head = await requestPage(port, product.path, 'HEAD');
    assert.strictEqual(head.status, 200);
    assert.strictEqual(head.body, '');
  }));
  const sitemap = await requestPage(port, '/sitemap.xml');
  assert.strictEqual(sitemap.status, 200);
  assert(sitemap.headers['content-type'].startsWith('application/xml'));
  assert.strictEqual((sitemap.body.match(/<loc>/g) || []).length, 37);
  for (const route of [...collections.map(item => item.path), ...seoProducts.map(item => item.path)]) {
    assert(sitemap.body.includes(`<loc>${siteUrl}${route}</loc>`));
  }
  assert(!sitemap.body.includes('localhost'));
  const robots = await requestPage(port, '/robots.txt');
  assert.strictEqual(robots.status, 200);
  assert(robots.body.includes(`Sitemap: ${siteUrl}/sitemap.xml`));
  for (const [alias, canonical] of [['/index.html', '/'], ['/hing/', '/hing'], ['/pulses.html', '/pulses'], [`${seoProducts[0].path}/`, seoProducts[0].path]]) {
    const response = await requestPage(port, alias);
    assert.strictEqual(response.status, 301);
    assert.strictEqual(response.headers.location, canonical);
  }
  for (const route of ['/products/hing/hing-oil', '/products/hing/hing-goli', '/products/saffron/not-a-product', '/seo.js', '/tests.js']) {
    assert.strictEqual((await requestPage(port, route)).status, 404);
  }
} finally {
  preview.kill();
}
console.log('All collection regressions and SEO checks passed: 34 server-rendered product pages, metadata, structured data, images, internal links, redirects, robots, and 37 sitemap URLs.');

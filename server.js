import http from 'http';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { collections, seoProducts, renderCollectionSeo, renderProductPage, renderSitemap, siteUrl } from './seo.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const publicFiles = new Set(['index.html', 'styles.css', 'app.js', 'catalog.js', 'navigation.js', 'pulses.html', 'pulses.css', 'pulses.js', 'pulses-catalog.js', 'hing.html', 'hing.js', 'hing-catalog.js', 'collection.js', 'product.css', 'i18n.js', 'i18n-hi.js']);

const server = http.createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' });
    response.end('Method not allowed');
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch (error) {
    response.writeHead(400);
    response.end('Invalid request URL');
    return;
  }
  const aliases = new Map([['/index.html', '/'], ['/pulses.html', '/pulses'], ['/hing.html', '/hing']]);
  const normalizedPath = aliases.get(pathname) || (pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname);
  if (normalizedPath !== pathname && (collections.some(item => item.path === normalizedPath) || seoProducts.some(item => item.path === normalizedPath))) {
    response.writeHead(301, { Location: normalizedPath });
    response.end();
    return;
  }
  const product = seoProducts.find(item => item.path === pathname);
  const dynamicContent = product ? renderProductPage(product) : pathname === '/sitemap.xml' ? renderSitemap() : pathname === '/robots.txt' ? `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n` : null;
  if (dynamicContent !== null) {
    response.writeHead(200, {
      'Content-Type': pathname === '/sitemap.xml' ? 'application/xml; charset=utf-8' : pathname === '/robots.txt' ? 'text/plain; charset=utf-8' : mime['.html'],
      'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache'
    });
    response.end(request.method === 'HEAD' ? undefined : dynamicContent);
    return;
  }
  const collection = collections.find(item => item.path === pathname);
  const relative = collection ? collection.id === 'saffron' ? 'index.html' : `${collection.id}.html` : pathname.slice(1);
  const filename = path.resolve(root, relative);
  if ((!publicFiles.has(relative) && !relative.startsWith('assets/')) || !filename.startsWith(root + path.sep)) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }
  try {
    const file = await readFile(filename);
    const content = collection ? renderCollectionSeo(file.toString(), collection) : file;
    response.writeHead(200, {
      'Content-Type': mime[path.extname(filename)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': relative.startsWith('assets/') ? 'public, max-age=86400' : 'no-cache'
    });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    console.error('Unable to serve file:', error);
    response.writeHead(500);
    response.end('Unable to load this resource');
  }
});

server.on('error', error => {
  console.error('Leafy India server failed:', error);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => console.log(`Leafy India is ready at http://localhost:${server.address().port}`));

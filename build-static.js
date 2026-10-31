// Writes every product page as a static file so the site also works on static hosts such as GitHub Pages.
// Run `npm run build` after changing products, then upload the generated products/ folder with the rest of the site.
import { mkdir, rm, writeFile } from 'fs/promises';
import { pathToFileURL } from 'url';
import { seoProducts, renderProductPage } from './seo.js';

const root = new URL('./products/', import.meta.url);

export const staticProductFile = product => `${product.path.replace(/^\/products\//, '')}.html`;

export async function buildStaticPages() {
  await rm(root, { recursive: true, force: true });
  for (const product of seoProducts) {
    const file = new URL(staticProductFile(product), root);
    await mkdir(new URL('./', file), { recursive: true });
    await writeFile(file, renderProductPage(product));
  }
  return seoProducts.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const count = await buildStaticPages();
  console.log(`Wrote ${count} static product pages to products/.`);
}

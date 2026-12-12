import fs from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';

const root = process.cwd();
const dist = path.join(root, 'dist');
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
const { PRODUCTS, CATEGORIES, categoryPath, productPath } = await vite.ssrLoadModule('/src/store.js');
const paths = ['/', '/shop/', '/cart/', '/phone-shop-kollupitiya/', '/phone-shop-liberty-plaza/', ...CATEGORIES.map(categoryPath), ...PRODUCTS.map(productPath)];

for (const route of paths) {
  const { html, head } = render(route);
  const page = template.replace(/<title>.*?<\/title>/, '').replace('</head>', `${head}</head>`).replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  const target = path.join(dist, route === '/' ? 'index.html' : `${route.slice(1)}index.html`);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, page);
}

const xmlEscape = str => String(str).replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;' })[char]);
const sitemapPaths = paths.filter(p => p !== '/cart/');
await fs.writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapPaths.map(p => `  <url><loc>${xmlEscape(`https://frenchmobiles.com${p}`)}</loc></url>`).join('\n')}\n</urlset>\n`);
await fs.writeFile(path.join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nDisallow: /ADMIN.html\nSitemap: https://frenchmobiles.com/sitemap.xml\n');
await fs.copyFile(path.join(root, 'ADMIN.html'), path.join(dist, 'ADMIN.html'));
const legacy = (fallback, script = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><meta name="viewport" content="width=device-width,initial-scale=1">${script ? '' : `<meta http-equiv="refresh" content="0;url=${fallback}">`}<title>Redirecting | French Mobile</title></head><body><a href="${fallback}">Continue to French Mobile</a><script>${script || `location.replace(${JSON.stringify(fallback)})`}</script></body></html>`;
const productRoutes = Object.fromEntries(PRODUCTS.map(p => [p.id, productPath(p)]));
await fs.writeFile(path.join(dist, 'product-details.html'), legacy('/shop/', `const routes=${JSON.stringify(productRoutes)};location.replace(routes[new URLSearchParams(location.search).get('id')]||'/shop/')`));
const categoryRoutes = { Mobile: '/category/mobile-phones/', IPad: '/category/tablets/', Laptop: '/category/laptops-mac/', Accessories: '/category/accessories/', Audio: '/category/audio/', Watch: '/category/smart-watches/' };
await fs.writeFile(path.join(dist, 'category.html'), legacy('/shop/', `const routes=${JSON.stringify(categoryRoutes)};location.replace(routes[new URLSearchParams(location.search).get('category')]||'/shop/')`));
await fs.writeFile(path.join(dist, 'cart.html'), legacy('/cart/'));
await fs.writeFile(path.join(dist, 'about-us.html'), legacy('/phone-shop-liberty-plaza/'));
await fs.writeFile(path.join(dist, 'i.html'), legacy('/'));
console.log(`Pre-rendered ${paths.length} HTML pages and sitemap.xml.`);
await vite.close();

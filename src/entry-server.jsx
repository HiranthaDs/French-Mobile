import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { getRoute, pageMeta, SITE, PHONE, categoryFor } from './store.js';

const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
export function render(pathname) {
  const route = getRoute(pathname);
  const meta = pageMeta(route);
  const url = SITE + meta.path;
  const defaultImage = `${SITE}/french-mobile-kollupitiya-phone-shop.jpg`;
  const previewImage = route.kind === 'product' && route.product?.images?.[0] ? new URL(route.product.images[0], SITE).href : defaultImage;
  const localBusiness = {
    '@context': 'https://schema.org', '@type': 'ElectronicsStore', '@id': `${SITE}/#store`,
    name: 'French Mobile', url: SITE, image: defaultImage, logo: `${SITE}/logo.png`, telephone: `+94${PHONE.slice(1)}`,
    address: { '@type': 'PostalAddress', streetAddress: '1/26, First Floor, Liberty Plaza', addressLocality: 'Kollupitiya', addressRegion: 'Colombo', postalCode: '00300', addressCountry: 'LK' },
    geo: { '@type': 'GeoCoordinates', latitude: 6.9050506, longitude: 79.856582 },
    sameAs: ['https://www.facebook.com/Frenchmobileshop/', 'https://www.instagram.com/french_mobile_lk/', 'https://www.tiktok.com/@french.mobile']
  };
  const schema = route.kind === 'product' && route.product ? {
    '@context': 'https://schema.org', '@type': 'Product', name: route.product.name,
    image: route.product.images.map(image => new URL(image, SITE).href), description: route.product.description.slice(0, 500),
    sku: route.product.id, brand: { '@type': 'Brand', name: route.product.brand || 'French Mobile' },
    offers: { '@type': 'Offer', url, priceCurrency: 'LKR', price: route.product.price, availability: /out of stock|sold out/i.test(route.product.status) ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', seller: { '@id': `${SITE}/#store` } }
  } : { '@context': 'https://schema.org', '@type': 'WebSite', name: 'French Mobile', url: SITE };
  const crumbs = route.kind === 'product' && route.product ? {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: categoryFor(route.product), item: SITE + '/shop/' },
      { '@type': 'ListItem', position: 3, name: route.product.name, item: url }
    ]
  } : null;
  const webPage = { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`, url, name: meta.title, description: meta.description, primaryImageOfPage: { '@type': 'ImageObject', url: previewImage, ...(previewImage === defaultImage ? { width: 1200, height: 630 } : {}) }, about: { '@id': `${SITE}/#store` } };
  const head = [
    `<title>${escape(meta.title)}</title>`,
    `<meta name="description" content="${escape(meta.description)}">`,
    `<meta name="robots" content="${route.kind === 'cart' ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="${route.kind === 'product' ? 'product' : 'website'}">`,
    `<meta property="og:title" content="${escape(meta.title)}">`,
    `<meta property="og:description" content="${escape(meta.description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${escape(previewImage)}">`,
    `<meta property="og:image:alt" content="${escape(route.kind === 'product' ? route.product?.name || 'French Mobile' : 'French Mobile phones at Liberty Plaza, Kollupitiya')}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escape(meta.title)}">`,
    `<meta name="twitter:description" content="${escape(meta.description)}">`,
    `<meta name="twitter:image" content="${escape(previewImage)}">`,
    `<script type="application/ld+json">${json(localBusiness)}</script>`,
    `<script type="application/ld+json">${json(schema)}</script>`,
    `<script type="application/ld+json">${json(webPage)}</script>`,
    crumbs ? `<script type="application/ld+json">${json(crumbs)}</script>` : ''
  ].join('');
  return { html: renderToString(<App pathname={pathname} />), head, meta };
}

import products from './products.json';

export const PRODUCTS = products;
export const SITE = 'https://frenchmobiles.com';
export const PHONE = '0707484242';
export const WHATSAPP = '94707484242';
export const ADDRESS = '1/26, First Floor, Liberty Plaza, Kollupitiya, Colombo 03, Sri Lanka';
export const money = value => `රු${Math.round(Number(value) || 0).toLocaleString('en-LK')}`;
export const categoryFor = product => {
  const text = `${product.type} ${product.name}`.toLowerCase();
  if (/camera|osmo|gimbal/.test(text)) return 'Cameras & Tech';
  if (/mac|laptop/.test(text)) return 'Laptops & Mac';
  if (/ipad|tablet/.test(text)) return 'Tablets';
  if (/watch/.test(text)) return 'Smart Watches';
  if (/airpod|earbud|headphone|speaker|audio/.test(text)) return 'Audio';
  if (/case|cover|charger|cable|accessor/.test(text)) return 'Accessories';
  return 'Mobile Phones';
};
export const CATEGORIES = ['Mobile Phones', 'Accessories', 'Smart Watches', 'Audio', 'Laptops & Mac', 'Tablets', 'Cameras & Tech'];
export const slug = value => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const productPath = product => `/product/${product.slug}/`;
export const categoryPath = category => `/category/${slug(category)}/`;
export const getRoute = pathname => {
  const path = pathname.replace(/index\.html$/, '').replace(/\/$/, '') || '';
  if (path.startsWith('/product/')) return { kind: 'product', product: PRODUCTS.find(p => p.slug === path.split('/')[2]) };
  if (path.startsWith('/category/')) return { kind: 'category', category: CATEGORIES.find(c => slug(c) === path.split('/')[2]) };
  if (path === '/shop') return { kind: 'shop' };
  if (path === '/cart') return { kind: 'cart' };
  if (path === '/phone-shop-kollupitiya') return { kind: 'local', place: 'Kollupitiya' };
  if (path === '/phone-shop-liberty-plaza') return { kind: 'local', place: 'Liberty Plaza' };
  return { kind: 'home' };
};
export const pageMeta = route => {
  const common = 'French Mobile';
  switch (route.kind) {
    case 'product': return route.product ? { title: `${route.product.name} Price in Sri Lanka | ${common}`, description: `Shop ${route.product.name} at French Mobile, Liberty Plaza, Kollupitiya. View current price, storage options and warranty. Call 070 748 4242.`, path: productPath(route.product) } : { title: 'Product Not Found | French Mobile', description: 'Browse phones at French Mobile.', path: '/shop/' };
    case 'category': return { title: `${route.category || 'Products'} in Sri Lanka | ${common}`, description: `Shop ${route.category || 'phones'} at French Mobile in Liberty Plaza, Kollupitiya. Explore current products and prices.`, path: categoryPath(route.category || 'Mobile Phones') };
    case 'shop': return { title: `Shop Phones & Electronics in Sri Lanka | ${common}`, description: 'Browse mobile phones, accessories, watches, audio and laptops from French Mobile in Liberty Plaza, Kollupitiya.', path: '/shop/' };
    case 'local': return { title: `Mobile Phone Shop in ${route.place} | ${common}`, description: `Visit French Mobile at ${ADDRESS}. Shop iPhones, Samsung phones and accessories. Call 070 748 4242 for current stock.`, path: route.place === 'Kollupitiya' ? '/phone-shop-kollupitiya/' : '/phone-shop-liberty-plaza/' };
    case 'cart': return { title: `Your Cart | ${common}`, description: 'Review your selected products.', path: '/cart/' };
    default: return { title: `Mobile Phone Shop in Kollupitiya & Liberty Plaza | ${common}`, description: `French Mobile is a phone shop at ${ADDRESS}. Browse iPhones, Samsung phones, accessories and more with current prices.`, path: '/' };
  }
};

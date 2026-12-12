import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import Papa from 'papaparse';
import sharp from 'sharp';

const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRgr3pzReDPhq8__VU-XESyF3DjNoa9j6K4EGOBqxUD7xuFPiLBiPmpf_kjknvsbAYCxTpTD9saTHKU/pub?output=csv';
const target = new URL('../src/products.json', import.meta.url);
const imageDirectory = new URL('../public/product-images/', import.meta.url);
const clean = value => String(value ?? '').trim();
const number = value => Number(String(value ?? '').replace(/[^\d.]/g, '')) || 0;
const slug = value => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function mirrorImage(source) {
  if (!/^https?:\/\//i.test(source)) return null;
  const name = createHash('sha256').update(source).digest('hex').slice(0, 24) + '.webp';
  const file = new URL(name, imageDirectory);
  let cached = false;
  try {
    const stat = await fs.stat(file);
    cached = true;
    if (process.env.FORCE_IMAGE_REFRESH !== '1' && Date.now() - stat.mtimeMs < 24 * 60 * 60 * 1000) return `/product-images/${name}`;
  } catch { /* download */ }
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(source, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FrenchMobileImageSync/1.0; +https://frenchmobiles.com/)' },
        signal: AbortSignal.timeout(18000)
      });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`HTTP ${response.status}`);
      const input = Buffer.from(await response.arrayBuffer());
      const output = await sharp(input, { failOn: 'error' }).rotate().resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 84, effort: 4 }).toBuffer();
      const info = await sharp(output).metadata();
      if (!info.width || !info.height || info.width < 80 || info.height < 80) throw new Error('Image too small');
      await fs.writeFile(file, output);
      return `/product-images/${name}`;
    } catch (error) {
      if (attempt === 2) { console.warn(`Image unavailable: ${source} (${error.message})`); return cached ? `/product-images/${name}` : null; }
      await delay(500 * (attempt + 1));
    }
  }
}

async function mirrorProducts(products) {
  await fs.mkdir(imageDirectory, { recursive: true });
  const sources = [...new Set(products.flatMap(p => p.images))];
  const results = new Map();
  let next = 0;
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (next < sources.length) {
      const source = sources[next++];
      results.set(source, await mirrorImage(source));
    }
  }));
  for (const product of products) product.images = product.images.map(source => results.get(source)).filter(Boolean);
  const missing = products.filter(p => p.images.length === 0);
  if (missing.length) throw new Error(`No usable images for: ${missing.map(p => p.name).join(', ')}`);
  const contentHashes = new Map();
  const hashFor = async image => {
    if (!contentHashes.has(image)) contentHashes.set(image, createHash('sha256').update(await fs.readFile(new URL(image.slice(1), new URL('../public/', import.meta.url)))).digest('hex'));
    return contentHashes.get(image);
  };
  const seenPrimary = new Set();
  for (const product of products) {
    const unique = [];
    const seenThisProduct = new Set();
    for (const image of product.images) {
      const hash = await hashFor(image);
      if (!seenThisProduct.has(hash)) { unique.push(image); seenThisProduct.add(hash); }
    }
    const hashes = await Promise.all(unique.map(hashFor));
    const alternate = hashes.findIndex(hash => !seenPrimary.has(hash));
    if (alternate > 0) unique.unshift(...unique.splice(alternate, 1));
    product.images = unique;
    seenPrimary.add(await hashFor(unique[0]));
  }
  console.log(`Mirrored ${[...results.values()].filter(Boolean).length}/${sources.length} product images locally.`);
}

try {
  const response = await fetch(csvUrl, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Product sheet returned ${response.status}`);
  const rows = Papa.parse(await response.text(), { header: true, skipEmptyLines: true }).data;
  const products = rows.map(row => {
    let extra = {};
    try { extra = JSON.parse(row['Data (json)'] || row['Data(JSON)'] || '{}'); } catch { /* keep usable row */ }
    const name = clean(extra.Product_Name || row.Product_Name);
    const id = clean(row.Product_ID || extra.Product_ID);
    const variants = Array.isArray(extra.variants) ? extra.variants.map(v => ({
      label: [v.ram && v.ram !== '0GB' ? v.ram : '', v.rom].filter(Boolean).join(' / ') || 'Standard',
      price: number(v.discountPrice || v.price),
      originalPrice: number(v.discountPrice ? v.price : 0),
      kokoAmount: number(v.kokoAmount),
      cardAmount: number(v.cardAmount)
    })).filter(v => v.price > 0) : [];
    const images = Array.from({ length: 8 }, (_, i) => clean(row[`Image_URL${i + 1}`])).filter(Boolean);
    const price = variants.length ? Math.min(...variants.map(v => v.price)) : number(extra.Discount_Price || extra.Price || row.Price);
    return {
      id, slug: `${slug(name)}-${slug(id)}`, name,
      type: clean(extra.Product_Type || extra.Category || row.Category || 'Other'),
      brand: clean(extra.Brand || row.Brand), condition: clean(extra.Condition || 'Brand New'),
      warranty: clean(extra.Warranty), status: clean(extra.Status || 'In Stock'),
      description: clean(row.Description || extra.Description).replace(/\s{4,}/g, ' '),
      images, price, originalPrice: variants.length ? variants[0].originalPrice : number(extra.Price), variants
    };
  }).filter(p => p.id && p.name && p.price && !/hidden|draft|inactive|deleted/i.test(p.status));
  if (!products.length) throw new Error('Sheet has no valid products');
  await mirrorProducts(products);
  await fs.mkdir(new URL('../src/', import.meta.url), { recursive: true });
  await fs.writeFile(target, JSON.stringify(products, null, 2));
  console.log(`Synced ${products.length} products from Google Sheets.`);
} catch (error) {
  if (error.message.startsWith('No usable images')) throw error;
  try { await fs.access(target); console.warn(`Using last product snapshot: ${error.message}`); }
  catch { throw error; }
}

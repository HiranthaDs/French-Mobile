import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import products from '../src/products.json' with { type: 'json' };

const errors = [];
const primary = new Map();
let checked = 0;
for (const product of products) {
  if (!product.images?.length) { errors.push(`${product.name}: no image`); continue; }
  for (const image of product.images) {
    if (!image.startsWith('/product-images/')) { errors.push(`${product.name}: external image remains`); continue; }
    const file = new URL(`../public${image}`, import.meta.url);
    try {
      const bytes = await fs.readFile(file);
      const metadata = await sharp(bytes).metadata();
      if (metadata.width < 80 || metadata.height < 80) errors.push(`${product.name}: image too small`);
      if (image === product.images[0]) {
        const hash = createHash('sha256').update(bytes).digest('hex');
        if (primary.has(hash)) errors.push(`${product.name}: same main image as ${primary.get(hash)}`);
        primary.set(hash, product.name);
      }
      checked++;
    } catch (error) { errors.push(`${product.name}: missing or corrupt ${image} (${error.message})`); }
  }
}
if (errors.length) throw new Error(`Product image audit failed:\n${errors.join('\n')}`);
console.log(`Verified ${checked} local images for ${products.length} products; every primary image is distinct.`);

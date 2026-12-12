import React from 'react';
import { money } from './store.js';

export default function KokoAmount({ product, className = '' }) {
  const amount = product.variants?.[0]?.kokoAmount || product.price / 3;
  return <div className={`koko-amount ${className}`} aria-label={`Three Koko installments of ${money(amount)} each`}>
    <span>3 × <strong>{money(amount)}</strong></span>
    <img src="/Koko logo.png" alt="Koko" loading="lazy"/>
  </div>;
}

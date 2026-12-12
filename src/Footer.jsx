import React from 'react';
import { ArrowUpRight, Facebook, Headphones, Instagram, MapPin } from 'lucide-react';
import KokoAmount from './KokoAmount.jsx';
import WhatsAppIcon from './WhatsAppIcon.jsx';
import { ADDRESS, PHONE, PRODUCTS, WHATSAPP, categoryFor, money, productPath } from './store.js';

function FooterProducts({ title, products }) {
  return <section className="footer-product-column" aria-label={title}>
    <h2>{title}</h2>
    {products.map(product => <article className="footer-mini-product" key={product.id}>
      <a href={productPath(product)} className="footer-mini-image"><img src={product.images[0]} alt="" loading="lazy"/></a>
      <div><a href={productPath(product)} className="footer-mini-name">{product.name}</a><strong>{money(product.price)}</strong><KokoAmount product={product}/></div>
    </article>)}
  </section>;
}

export default function Footer() {
  const featured = PRODUCTS.slice(0, 3);
  const featuredIds = new Set(featured.map(p => p.id));
  const popular = PRODUCTS.filter(p => categoryFor(p) === 'Mobile Phones' && !featuredIds.has(p.id)).slice(0, 3);
  const shownIds = new Set([...featured, ...popular].map(p => p.id));
  const onSale = PRODUCTS.filter(p => p.originalPrice > p.price && !shownIds.has(p.id)).slice(0, 3);
  return <footer className="footer banana-footer">
    <div className="footer-product-columns wrap">
      <FooterProducts title="Featured Products" products={featured}/>
      <FooterProducts title="Popular Picks" products={popular}/>
      <FooterProducts title="On-sale Products" products={onSale}/>
    </div>
    <div className="footer-main"><div className="wrap footer-main-grid">
      <div className="footer-contact-block">
        <a href="/" aria-label="French Mobile home"><img className="footer-main-logo" src="/logo.png" alt="French Mobile" loading="lazy"/></a>
        <div className="footer-call"><Headphones size={27}/><div><span>Got questions? Call us</span><a href={`tel:${PHONE}`}>070 748 4242</a></div></div>
        <div className="footer-address"><strong>Contact Info</strong><address>{ADDRESS}</address><a href="mailto:frenchmobilelk@gmail.com">frenchmobilelk@gmail.com</a></div>
        <div className="footer-socials"><a href="https://www.facebook.com/Frenchmobileshop/" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={18}/></a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><WhatsAppIcon size={19}/></a><a href="https://www.instagram.com/french_mobile_lk/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18}/></a></div>
      </div>
      <nav className="footer-menu" aria-label="Quick Navigation"><h2>Quick Navigation</h2><a href="/">Home</a><a href="/shop/">Shop</a><a href="/phone-shop-liberty-plaza/">Visit Our Store</a><a href="/cart/">Your Cart</a></nav>
      <nav className="footer-menu" aria-label="Customer Care"><h2>Customer Care</h2><a href={`tel:${PHONE}`}>Call the Shop</a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp Us</a><a href="/phone-shop-kollupitiya/">Find Us in Kollupitiya</a><a href="mailto:frenchmobilelk@gmail.com">Email Us</a></nav>
      <div className="footer-visit"><span>VISIT FRENCH MOBILE</span><h2>Liberty Plaza,<br/>Colombo 03.</h2><p>Explore phones and everyday tech at our first-floor showroom.</p><a href="https://maps.google.com/?q=French+Mobile+Liberty+Plaza+Colombo" target="_blank" rel="noreferrer"><MapPin size={16}/> Get directions <ArrowUpRight size={15}/></a></div>
    </div></div>
    <div className="footer-copyright"><div className="wrap"><span>© {new Date().getFullYear()} French Mobile. All rights reserved.</span><span>Developed by <a href="https://www.hichweb.com/" target="_blank" rel="noreferrer">HICH Web Development</a> · <a href="https://www.hichweb.com/" target="_blank" rel="noreferrer">www.hichweb.com</a> · <a href="tel:0714112113">071 411 2113</a></span></div></div>
  </footer>;
}

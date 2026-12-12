import React, { useRef, useState } from 'react';
import { ArrowUpRight, Cable, Camera, ChevronRight, CreditCard, Headphones, Heart, Laptop, MapPin, Pause, Play, ShieldCheck, Smartphone, Tablet, Truck, Watch } from 'lucide-react';
import { CATEGORIES, PRODUCTS, categoryFor, categoryPath, money, productPath } from './store.js';

const categoryIcons = [Smartphone, Cable, Watch, Headphones, Laptop, Tablet, Camera];
const image = product => product?.images?.[0] || '';

function SectionTitle({ kicker, title, href, link = 'Explore all' }) {
  return <div className="modern-section-title"><div><span className="modern-kicker">{kicker}</span><h2>{title}</h2></div><a href={href}>{link}<ArrowUpRight size={18}/></a></div>;
}

function ModernCard({ product, add, favorite, toggleFavorite }) {
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const imageRef = useRef(null);
  React.useEffect(() => { if (imageRef.current?.complete) { setImageReady(true); if (!imageRef.current.naturalWidth) setImageFailed(true); } }, []);
  const saved = favorite.includes(product.id);
  const available = !/out of stock|sold out/i.test(product.status);
  return <article className="modern-card">
    <div className="modern-card-image" data-loading={!imageReady}><a href={productPath(product)}>{imageFailed ? <span className="image-unavailable">Photo unavailable for {product.name}</span> : <img ref={imageRef} src={image(product)} alt={product.name} loading="lazy" onLoad={() => setImageReady(true)} onError={() => { setImageFailed(true); setImageReady(true); }}/>}</a><span className="modern-card-tag">{categoryFor(product)}</span><button className={`modern-heart ${saved ? 'saved' : ''}`} onClick={() => toggleFavorite(product.id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={17} fill={saved ? 'currentColor' : 'none'}/></button></div>
    <div className="modern-card-info"><span className="modern-card-brand">{product.brand || 'French Mobile'}</span><a href={productPath(product)}>{product.name}</a><div className="modern-card-prices"><strong>{money(product.price)}</strong>{product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}</div><p>or 3 × {money(product.variants[0]?.kokoAmount || product.price / 3)} with <b>KOKO</b></p><button disabled={!available} onClick={() => add(product, 0)}>{available ? 'Add to cart' : 'Out of stock'}<ArrowUpRight size={17}/></button></div>
  </article>;
}

function CategoryTile({ category, index }) {
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const imageRef = useRef(null);
  React.useEffect(() => { if (imageRef.current?.complete) { setImageReady(true); if (!imageRef.current.naturalWidth) setImageFailed(true); } }, []);
  const Icon = categoryIcons[index];
  const sample = PRODUCTS.find(p => categoryFor(p) === category);
  return <a href={categoryPath(category)} className={`modern-category modern-category-${index}`} data-loading={!imageReady}><span className="modern-category-icon"><Icon size={26} strokeWidth={1.6}/></span>{imageFailed ? <span className="image-unavailable">{category}</span> : <img ref={imageRef} src={index === 4 ? '/category-laptop.webp' : sample ? image(sample) : ''} alt="" loading="lazy" onLoad={() => setImageReady(true)} onError={() => { setImageFailed(true); setImageReady(true); }}/>}<span className="modern-category-bottom"><strong>{category}</strong><ArrowUpRight size={19}/></span></a>;
}

function ProductSection({ kicker, title, products, href, add, favorite, toggleFavorite }) {
  if (!products.length) return null;
  return <section className="modern-product-section"><SectionTitle kicker={kicker} title={title} href={href}/><div className="modern-product-grid">{products.map(p => <ModernCard key={p.id} product={p} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>)}</div></section>;
}

export default function HomeModern({ add, favorite, toggleFavorite }) {
  const video = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  React.useEffect(() => { if (video.current?.readyState >= 2) setVideoReady(true); }, []);
  const phones = PRODUCTS.filter(p => categoryFor(p) === 'Mobile Phones');
  const laptops = PRODUCTS.filter(p => categoryFor(p) === 'Laptops & Mac');
  const audio = PRODUCTS.filter(p => categoryFor(p) === 'Audio');
  const toggleVideo = () => { if (!video.current) return; if (video.current.paused) { video.current.play(); setPlaying(true); } else { video.current.pause(); setPlaying(false); } };
  return <main className="modern-home">
    <div className="modern-hero-layout wrap"><aside className="modern-departments"><div className="modern-dept-head"><span>SHOP BY CATEGORY</span><span>01 — 06</span></div>{CATEGORIES.map((c,i) => { const Icon = categoryIcons[i]; return <a href={categoryPath(c)} key={c}><Icon size={19} strokeWidth={1.8}/><span>{c}</span><ChevronRight size={17}/></a>; })}<a className="modern-dept-all" href="/shop/">View the whole collection <ArrowUpRight size={17}/></a></aside>
      <section className="modern-hero"><div className="modern-hero-copy"><span className="modern-kicker">THE SMART WAY TO SHOP TECH</span><h1>Your next phone<br/><em>starts here.</em></h1><p>Find the latest phones and everyday tech at French Mobile, Liberty Plaza.</p><a className="modern-cta" href={categoryPath('Mobile Phones')}>Explore phones <ArrowUpRight size={19}/></a><div className="modern-hero-meta"><span className="meta-dot"/> iPhone 17 Pro collection <span className="meta-line"/> Colombo 03</div></div><div className="modern-hero-video" data-loading={!videoReady}><video ref={video} src="/hero.mp4" autoPlay muted loop playsInline preload="metadata" poster="/hero-poster.jpg" aria-label="iPhone 17 Pro video" onLoadedMetadata={e => { e.currentTarget.currentTime = 2; }} onLoadedData={() => setVideoReady(true)} onError={() => setVideoReady(true)}/><span className="modern-video-glow"/><button onClick={toggleVideo} aria-label={playing ? 'Pause hero video' : 'Play hero video'}>{playing ? <Pause size={15}/> : <Play size={15}/>}<span>{playing ? 'PAUSE FILM' : 'PLAY FILM'}</span></button></div><div className="modern-hero-index">01 / 03 <span/></div></section>
    </div>
    <section className="modern-assurance wrap"><div><Truck/><span><strong>Islandwide delivery</strong><small>Ask our team for options</small></span></div><div><ShieldCheck/><span><strong>Warranty support</strong><small>Confidence with every device</small></span></div><div><CreditCard/><span><strong>Flexible payments</strong><small>Koko and card options</small></span></div><div><MapPin/><span><strong>Visit us in Colombo</strong><small>Liberty Plaza, Kollupitiya</small></span></div></section>
    <div className="modern-main wrap"><section className="modern-category-section"><SectionTitle kicker="FIND YOUR FIT" title="Shop by category" href="/shop/" link="All categories"/><p className="modern-lead">Everything you need to stay connected, in one place.</p><div className="modern-category-grid">{CATEGORIES.slice(0,6).map((c,i) => <CategoryTile key={c} category={c} index={i}/>)}</div></section>
      <ProductSection kicker="CURATED FOR YOU" title="The latest in mobile" products={phones.slice(0, 4)} href={categoryPath('Mobile Phones')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <section className="modern-editorial"><div className="modern-editorial-copy"><span className="modern-kicker">THE NEW STANDARD</span><h2>Power in every<br/><em>detail.</em></h2><p>Meet the iPhone 17 Pro family. Explore storage options, discover current prices and find the one that fits your day.</p><a href={productPath(phones.find(p => /iphone 17 pro max/i.test(p.name)) || phones[0])}>Discover iPhone 17 Pro <ArrowUpRight size={18}/></a></div><div className="modern-editorial-art"><img src="/french mobile.png" alt="iPhone Pro collection" loading="lazy"/></div></section>
      <ProductSection kicker="MADE FOR MORE" title="Mac & laptops" products={laptops.slice(0, 4)} href={categoryPath('Laptops & Mac')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <section className="modern-payment"><div><span className="modern-kicker">SHOP YOUR WAY</span><h2>More ways to make it yours.</h2><p>Ask about Koko installments and card payment options for your next device.</p><a href="/shop/">Explore the collection <ArrowUpRight size={18}/></a></div><img src="/Koko logo.png" alt="Koko payment option" loading="lazy"/></section>
      <ProductSection kicker="LISTEN IN STYLE" title="Audio essentials" products={audio.slice(0, 4)} href={categoryPath('Audio')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <section className="modern-visit"><div><span className="modern-kicker">COME SAY HELLO</span><h2>Find us at<br/>Liberty Plaza.</h2><p>First Floor, Kollupitiya, Colombo 03. Meet our team and see your next device in person.</p><a href="/phone-shop-liberty-plaza/">Plan your visit <ArrowUpRight size={18}/></a></div><div className="modern-visit-location"><MapPin size={52} strokeWidth={1.2}/><strong>COLOMBO 03</strong><span>6.9051° N · 79.8566° E</span></div></section>
      <section className="local-search-section"><div className="local-search-copy"><span className="modern-kicker">YOUR LOCAL TECH STORE</span><h2>Mobile phone shop in Kollupitiya, Colombo 03</h2><p>French Mobile is located on the first floor of Liberty Plaza in Kollupitiya. Browse our current selection of iPhones, Android phones, laptops, audio and accessories online, then speak to our team about stock, warranty and collection before you visit.</p><p>Looking for a phone shop in Liberty Plaza? Find our address, directions and contact details on the store page.</p><div className="local-search-links"><a href="/phone-shop-kollupitiya/">Phone shop in Kollupitiya <ArrowUpRight size={17}/></a><a href="/phone-shop-liberty-plaza/">Visit Liberty Plaza <ArrowUpRight size={17}/></a></div></div><div className="local-search-card"><img src="/french-mobile-kollupitiya-phone-shop.jpg" width="1200" height="630" loading="lazy" alt="French Mobile phone shop in Liberty Plaza, Kollupitiya"/><MapPin size={28}/><strong>French Mobile</strong><span>1/26, First Floor<br/>Liberty Plaza, Kollupitiya<br/>Colombo 03, Sri Lanka</span><a href="tel:0707484242">Call 070 748 4242 <ArrowUpRight size={16}/></a></div></section>
    </div>
  </main>;
}

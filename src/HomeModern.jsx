import React, { useRef, useState } from 'react';
import { ArrowUpRight, Cable, Camera, ChevronRight, CreditCard, Headphones, Heart, Laptop, MapPin, Pause, Play, ShieldCheck, Smartphone, Tablet, Truck, Watch } from 'lucide-react';
import { CATEGORIES, PRODUCTS, categoryFor, categoryPath, money, productPath } from './store.js';
import KokoAmount from './KokoAmount.jsx';

const categoryIcons = [Smartphone, Cable, Watch, Headphones, Laptop, Tablet, Camera];
const image = product => product?.images?.[0] || '';

function SectionTitle({ kicker, title, href, link = 'Explore all' }) {
  return <div className="modern-section-title"><div><span className="modern-kicker">{kicker}</span><h2>{title}</h2></div><a href={href}>{link}<ArrowUpRight size={18}/></a></div>;
}

export function ModernCard({ product, add, favorite, toggleFavorite }) {
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const imageRef = useRef(null);
  React.useEffect(() => { if (imageRef.current?.complete) { setImageReady(true); if (!imageRef.current.naturalWidth) setImageFailed(true); } }, []);
  const saved = favorite.includes(product.id);
  const available = !/out of stock|sold out/i.test(product.status);
  return <article className="modern-card">
    <div className="modern-card-image" data-loading={!imageReady}><a href={productPath(product)}>{imageFailed ? <span className="image-unavailable">Photo unavailable for {product.name}</span> : <img ref={imageRef} src={image(product)} alt={product.name} loading="lazy" onLoad={() => setImageReady(true)} onError={() => { setImageFailed(true); setImageReady(true); }}/>}</a><span className="modern-card-tag">{categoryFor(product)}</span><button className={`modern-heart ${saved ? 'saved' : ''}`} onClick={() => toggleFavorite(product.id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={17} fill={saved ? 'currentColor' : 'none'}/></button></div>
    <div className="modern-card-info"><span className="modern-card-brand">{product.brand || 'French Mobile'}</span><a href={productPath(product)}>{product.name}</a><div className="modern-card-prices"><strong>{money(product.price)}</strong>{product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}</div><KokoAmount product={product}/><button disabled={!available} onClick={() => add(product, 0)}>{available ? 'Add to cart' : 'Out of stock'}<ArrowUpRight size={17}/></button></div>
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
  const watches = PRODUCTS.filter(p => categoryFor(p) === 'Smart Watches');
  const tablets = PRODUCTS.filter(p => categoryFor(p) === 'Tablets');
  const accessories = PRODUCTS.filter(p => categoryFor(p) === 'Accessories');
  const featuredPhones = phones.slice(0, 4);
  const androidPhones = phones.filter(p => p.brand !== 'Apple' && !featuredPhones.includes(p)).slice(0, 4);
  const iphone18Inquiry = 'https://wa.me/94707484242?text=' + encodeURIComponent('Hi French Mobile, can you tell me about iPhone 18 Pro and iPhone 18 Pro Max availability?');
  const toggleVideo = () => { if (!video.current) return; if (video.current.paused) { video.current.play(); setPlaying(true); } else { video.current.pause(); setPlaying(false); } };
  return <main className="modern-home">
    <div className="modern-hero-layout wrap"><aside className="modern-departments"><div className="modern-dept-head"><span>SHOP BY CATEGORY</span><span>01 — 07</span></div>{CATEGORIES.map((c,i) => { const Icon = categoryIcons[i]; return <a href={categoryPath(c)} key={c}><Icon size={19} strokeWidth={1.8}/><span>{c}</span><ChevronRight size={17}/></a>; })}<a className="modern-dept-all" href="/shop/">View the whole collection <ArrowUpRight size={17}/></a></aside>
      <section className="modern-hero"><div className="modern-hero-copy"><span className="modern-kicker">THE SMART WAY TO SHOP TECH</span><h1>Your next phone<br/><em>starts here.</em></h1><p>Find the latest phones and everyday tech at French Mobile, Liberty Plaza.</p><a className="modern-cta" href={categoryPath('Mobile Phones')}>Explore phones <ArrowUpRight size={19}/></a><a className="modern-hero-feature" href="#iphone-18-pro">Meet iPhone 18 Pro <ArrowUpRight size={15}/></a><div className="modern-hero-meta"><span className="meta-dot"/> Latest iPhone generation <span className="meta-line"/> Colombo 03</div></div><div className="modern-hero-video" data-loading={!videoReady}><video ref={video} autoPlay muted loop playsInline preload="metadata" poster="/hero-mobile-poster.jpg" aria-label="iPhone 18 Pro hero video" onLoadedData={() => setVideoReady(true)} onError={() => setVideoReady(true)}><source media="(max-width: 600px)" src="/hero-iphone-18-mobile.mp4" type="video/mp4"/><source src="/hero-iphone-18-pro.mp4" type="video/mp4"/></video><span className="modern-video-glow"/><span className="modern-video-caption">WATCH THE iPHONE 18 PRO FILM</span><button onClick={toggleVideo} aria-label={playing ? 'Pause hero video' : 'Play hero video'}>{playing ? <Pause size={15}/> : <Play size={15}/>}<span>{playing ? 'PAUSE FILM' : 'PLAY FILM'}</span></button></div><div className="modern-hero-index">01 / 03 <span/></div></section>
    </div>
    <section className="modern-assurance wrap"><div><Truck/><span><strong>Islandwide delivery</strong><small>Ask our team for options</small></span></div><div><ShieldCheck/><span><strong>Warranty support</strong><small>Confidence with every device</small></span></div><div><CreditCard/><span><strong>Flexible payments</strong><small>Koko and card options</small></span></div><div><MapPin/><span><strong>Visit us in Colombo</strong><small>Liberty Plaza, Kollupitiya</small></span></div></section>
    <div className="modern-main wrap"><section className="modern-category-section"><SectionTitle kicker="FIND YOUR FIT" title="Shop by category" href="/shop/" link="All categories"/><p className="modern-lead">Everything you need to stay connected, in one place.</p><div className="modern-category-grid">{CATEGORIES.slice(0,6).map((c,i) => <CategoryTile key={c} category={c} index={i}/>)}</div></section>
      <ProductSection kicker="CURATED FOR YOU" title="The latest in mobile" products={featuredPhones} href={categoryPath('Mobile Phones')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <section className="modern-editorial" id="iphone-18-pro"><div className="modern-editorial-copy"><span className="modern-kicker">THE NEW GENERATION</span><h2>Meet iPhone 18<br/><em>Pro.</em></h2><p>Explore iPhone 18 Pro and iPhone 18 Pro Max. Ask our team about local availability and options at Liberty Plaza.</p><a href={iphone18Inquiry} target="_blank" rel="noreferrer">Ask about iPhone 18 Pro <ArrowUpRight size={18}/></a></div><div className="modern-editorial-art"><img src="/iphone-18-pro.jpg" alt="iPhone 18 Pro in Burgundy, front and back" loading="lazy"/></div></section>
      <ProductSection kicker="MORE TO EXPLORE" title="Android phones worth a look" products={androidPhones} href={categoryPath('Mobile Phones')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <ProductSection kicker="MADE FOR MORE" title="Mac & laptops" products={laptops.slice(0, 4)} href={categoryPath('Laptops & Mac')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <section className="modern-payment"><div><span className="modern-kicker">SHOP YOUR WAY</span><h2>More ways to make it yours.</h2><p>Ask about Koko installments and card payment options for your next device.</p><a href="/shop/">Explore the collection <ArrowUpRight size={18}/></a></div><img src="/Koko logo.png" alt="Koko payment option" loading="lazy"/></section>
      <ProductSection kicker="LISTEN IN STYLE" title="Audio essentials" products={audio.slice(0, 4)} href={categoryPath('Audio')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <ProductSection kicker="STAY IN SYNC" title="Smart watches for every day" products={watches.slice(0, 4)} href={categoryPath('Smart Watches')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <ProductSection kicker="WORK AND PLAY" title="Tablets made for more" products={tablets.slice(0, 4)} href={categoryPath('Tablets')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <ProductSection kicker="FINISH THE SETUP" title="The everyday essentials" products={accessories.slice(0, 4)} href={categoryPath('Accessories')} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>
      <section className="modern-visit"><div><span className="modern-kicker">COME SAY HELLO</span><h2>Find us at<br/>Liberty Plaza.</h2><p>First Floor, Kollupitiya, Colombo 03. Meet our team and see your next device in person.</p><a href="/phone-shop-liberty-plaza/">Plan your visit <ArrowUpRight size={18}/></a></div><div className="modern-visit-location"><MapPin size={52} strokeWidth={1.2}/><strong>COLOMBO 03</strong><span>6.9051° N · 79.8566° E</span></div></section>
      <section className="local-search-section"><div className="local-search-copy"><span className="modern-kicker">YOUR LOCAL TECH STORE</span><h2>Mobile phone shop in Kollupitiya, Colombo 03</h2><p>French Mobile is located on the first floor of Liberty Plaza in Kollupitiya. Browse our current selection of iPhones, Android phones, laptops, audio and accessories online, then speak to our team about stock, warranty and collection before you visit.</p><p>Looking for a phone shop in Liberty Plaza? Find our address, directions and contact details on the store page.</p><div className="local-search-links"><a href="/phone-shop-kollupitiya/">Phone shop in Kollupitiya <ArrowUpRight size={17}/></a><a href="/phone-shop-liberty-plaza/">Visit Liberty Plaza <ArrowUpRight size={17}/></a></div></div><div className="local-search-card"><img src="/french-mobile-kollupitiya-phone-shop.jpg" width="1200" height="630" loading="lazy" alt="French Mobile phone shop in Liberty Plaza, Kollupitiya"/><MapPin size={28}/><strong>French Mobile</strong><span>1/26, First Floor<br/>Liberty Plaza, Kollupitiya<br/>Colombo 03, Sri Lanka</span><a href="tel:0707484242">Call 070 748 4242 <ArrowUpRight size={16}/></a></div></section>
    </div>
  </main>;
}

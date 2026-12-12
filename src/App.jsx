import React, { useEffect, useMemo, useRef, useState } from 'react';
import HomeModern from './HomeModern.jsx';
import ProductModern from './ProductModern.jsx';
import HichMark from './HichMark.jsx';
import Snowfall from './Snowfall.jsx';
import { Search, ShoppingCart, Heart, UserRound, MapPin, Menu, X, ChevronDown, ChevronRight, Headphones, Truck, ShieldCheck, CreditCard, Phone, ArrowRight, SlidersHorizontal, Minus, Plus, Trash2, Facebook, Instagram, Check, Star, Grid2X2 } from 'lucide-react';
import { PRODUCTS, CATEGORIES, money, categoryFor, categoryPath, productPath, getRoute, PHONE, WHATSAPP, ADDRESS } from './store.js';

const readCart = () => { try { return JSON.parse(localStorage.getItem('french_mobile_cart_v2') || '[]').map(item => { const product = PRODUCTS.find(p => p.id === item.id); return product ? { ...item, image: product.images[0] || '', path: productPath(product) } : item; }); } catch { return []; } };
const firstImage = p => p.images?.[0] || '';
const stock = p => !/out of stock|sold out/i.test(p.status);

function ProductCard({ product, add, favorite, toggleFavorite }) {
  const [imageReady, setImageReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const imageRef = useRef(null);
  useEffect(() => { if (imageRef.current?.complete) { setImageReady(true); if (!imageRef.current.naturalWidth) setImageFailed(true); } }, []);
  const fav = favorite.includes(product.id);
  return <article className="product-card">
    <div className="card-top"><span className="card-category">{categoryFor(product)}</span><button className={`round-action ${fav ? 'active' : ''}`} aria-label={fav ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggleFavorite(product.id)}><Heart size={17} fill={fav ? 'currentColor' : 'none'} /></button></div>
    <a className="card-image" href={productPath(product)} data-loading={!imageReady}>{imageFailed ? <span className="image-unavailable">Photo unavailable for {product.name}</span> : <img ref={imageRef} src={firstImage(product)} alt={product.name} loading="lazy" onLoad={() => setImageReady(true)} onError={() => { setImageFailed(true); setImageReady(true); }}/>}</a>
    <div className="card-body"><a href={productPath(product)} className="card-name">{product.name}</a><div className="card-brand">{product.brand || 'French Mobile'} · {product.condition}</div>
      <div className="price-line"><strong>{money(product.price)}</strong>{product.originalPrice > product.price && <del>{money(product.originalPrice)}</del>}</div>
      <div className="installment">or 3 × {money(product.variants[0]?.kokoAmount || product.price / 3)} with <b>KOKO</b></div>
      <button className="card-button" disabled={!stock(product)} onClick={() => add(product, 0)}><ShoppingCart size={17} /> {stock(product) ? 'Add to cart' : 'Out of stock'}</button>
    </div>
  </article>;
}

function ProductGrid({ products, add, favorite, toggleFavorite }) {
  return products.length ? <div className="product-grid">{products.map(p => <ProductCard key={p.id} product={p} add={add} favorite={favorite} toggleFavorite={toggleFavorite} />)}</div> : <div className="empty-state"><Search size={34}/><h3>No products found</h3><p>Try a different search or category.</p></div>;
}

function SectionHeading({ eyebrow, title, href = '/shop/' }) { return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2></div><a href={href}>View all <ArrowRight size={17}/></a></div>; }

function Listing({ route, add, favorite, toggleFavorite }) {
  const category = route.kind === 'category' ? route.category : null;
  const [query, setQuery] = useState('');
  useEffect(() => { setQuery(new URLSearchParams(window.location.search).get('search') || ''); }, []);
  const [sort, setSort] = useState('featured');
  const [brand, setBrand] = useState('all');
  const [onlyStock, setOnlyStock] = useState(false);
  const candidates = useMemo(() => PRODUCTS.filter(p => !category || categoryFor(p) === category), [category]);
  const brands = [...new Set(candidates.map(p => p.brand).filter(Boolean))].sort();
  const visible = candidates.filter(p => (brand === 'all' || p.brand === brand) && (!onlyStock || stock(p)) && (!query || `${p.name} ${p.brand} ${p.type}`.toLowerCase().includes(query.toLowerCase()))).sort((a,b) => sort === 'price-low' ? a.price-b.price : sort === 'price-high' ? b.price-a.price : sort === 'name' ? a.name.localeCompare(b.name) : 0);
  return <main className="wrap listing-page"><div className="breadcrumbs"><a href="/">Home</a><ChevronRight size={14}/><span>{category || 'Shop'}</span></div><div className="listing-intro"><span className="eyebrow">FRENCH MOBILE STORE</span><h1>{category || 'Shop all products'}</h1><p>{category ? `Explore ${category.toLowerCase()} at French Mobile, Liberty Plaza, Kollupitiya.` : 'Explore phones, accessories and electronics at our Liberty Plaza shop.'}</p></div><div className="listing-layout"><aside className="filter-panel"><h2><SlidersHorizontal size={18}/> Filters</h2><h3>Categories</h3><a className={!category ? 'selected' : ''} href="/shop/">All products</a>{CATEGORIES.map(c => <a className={category === c ? 'selected' : ''} href={categoryPath(c)} key={c}>{c}</a>)}<h3>Brand</h3><select aria-label="Filter by brand" value={brand} onChange={e => setBrand(e.target.value)}><option value="all">All brands</option>{brands.map(b => <option key={b}>{b}</option>)}</select><label className="stock-filter"><input type="checkbox" checked={onlyStock} onChange={e => setOnlyStock(e.target.checked)}/> In stock only</label></aside><div className="listing-results"><div className="toolbar"><span>Showing {visible.length} products</span><div><input aria-label="Search products" placeholder="Search products" value={query} onChange={e => setQuery(e.target.value)}/><select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select></div></div><ProductGrid products={visible} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/></div></div></main>;
}

function CartPage({ cart, updateCart, removeCart }) {
  const total = cart.reduce((sum,item) => sum + item.price * item.qty, 0);
  const message = `Hi French Mobile, I'd like to order:\n${cart.map(item => `• ${item.name}${item.variantLabel ? ` (${item.variantLabel})` : ''} × ${item.qty} — ${money(item.price * item.qty)}`).join('\n')}\nTotal: ${money(total)}\nPlease confirm availability and delivery.`;
  return <main className="wrap cart-page"><div className="breadcrumbs"><a href="/">Home</a><ChevronRight size={14}/><span>Cart</span></div><h1>Your cart</h1>{cart.length ? <div className="cart-layout"><div className="cart-items">{cart.map(item => <article className="cart-item" key={item.key}><img src={item.image} alt=""/><div><a href={item.path}>{item.name}</a>{item.variantLabel && <small>{item.variantLabel}</small>}<strong>{money(item.price)}</strong></div><div className="qty-control"><button aria-label="Decrease quantity" onClick={() => updateCart(item.key, -1)}><Minus size={15}/></button><span>{item.qty}</span><button aria-label="Increase quantity" onClick={() => updateCart(item.key, 1)}><Plus size={15}/></button></div><button className="remove-btn" aria-label="Remove item" onClick={() => removeCart(item.key)}><Trash2 size={18}/></button></article>)}</div><aside className="cart-summary"><h2>Order summary</h2><div><span>Subtotal</span><strong>{money(total)}</strong></div><p>Final price and delivery are confirmed by our team.</p><a className="primary-btn" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Order via WhatsApp <ArrowRight size={18}/></a><a className="continue" href="/shop/">Continue shopping</a></aside></div> : <div className="empty-cart"><ShoppingCart size={48}/><h2>Your cart is empty</h2><p>Find something you love in our shop.</p><a className="primary-btn" href="/shop/">Shop products <ArrowRight size={17}/></a></div>}</main>;
}

function LocalPage({ place, add, favorite, toggleFavorite }) {
  const phones = PRODUCTS.filter(p => categoryFor(p) === 'Mobile Phones').slice(0,4);
  return <main className="wrap local-page"><div className="breadcrumbs"><a href="/">Home</a><ChevronRight size={14}/><span>Visit our shop</span></div><div className="local-hero"><div><span className="eyebrow">FRENCH MOBILE · COLOMBO 03</span><h1>Mobile phone shop in {place}</h1><p>French Mobile is on the first floor of Liberty Plaza in Kollupitiya, Colombo 03. Explore current phones online, speak to our team, or visit the store.</p><div className="local-buttons"><a className="primary-btn" href="https://maps.google.com/?q=French+Mobile+Liberty+Plaza+Colombo" target="_blank" rel="noreferrer"><MapPin size={18}/> Get directions</a><a className="outline-btn" href={`tel:${PHONE}`}><Phone size={18}/> Call 070 748 4242</a></div></div><div className="address-card"><MapPin size={33}/><h2>Visit French Mobile</h2><p>{ADDRESS}</p><a href="mailto:frenchmobilelk@gmail.com">frenchmobilelk@gmail.com</a></div></div><section className="local-content"><h2>Phones and accessories at Liberty Plaza</h2><p>Browse iPhones, Android phones, tablets, audio and accessories. Our listings show current catalogue prices and available options. Stock, final price and warranty details should be confirmed with our team before travel or payment.</p><p>Looking for a phone shop in Kollupitiya or a phone shop in Liberty Plaza? You can find us at the address above, or call for help choosing a device.</p></section><section><SectionHeading eyebrow="SHOP BEFORE YOU VISIT" title="Popular mobile phones" href={categoryPath('Mobile Phones')}/><ProductGrid products={phones} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/></section></main>;
}

export default function App({ pathname }) {
  const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const route = getRoute(path);
  const [cart, setCart] = useState([]);
  const [favorite, setFavorite] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [snowSeason, setSnowSeason] = useState(false);
  useEffect(() => { setCart(readCart()); try { setFavorite(JSON.parse(localStorage.getItem('french_mobile_favorites') || '[]')); } catch {} }, []);
  useEffect(() => { setSnowSeason(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Colombo', month: 'numeric' }).format(new Date()) === '12'); }, []);
  useEffect(() => { if (typeof window !== 'undefined') localStorage.setItem('french_mobile_cart_v2', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { if (typeof window !== 'undefined') localStorage.setItem('french_mobile_favorites', JSON.stringify(favorite)); }, [favorite]);
  const add = (product, variantIndex = 0, qty = 1) => {
    const variant = product.variants[variantIndex]; const key = `${product.id}:${variantIndex}`;
    setCart(current => { const existing = current.find(i => i.key === key); return existing ? current.map(i => i.key === key ? { ...i, qty: i.qty + qty } : i) : [...current, { key, id: product.id, name: product.name, variantLabel: variant?.label || '', price: variant?.price || product.price, image: firstImage(product), path: productPath(product), qty }]; });
    setNotice(`${product.name} added to cart`); setTimeout(() => setNotice(''), 3500);
  };
  const updateCart = (key, delta) => setCart(items => items.map(i => i.key === key ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  const removeCart = key => setCart(items => items.filter(i => i.key !== key));
  const toggleFavorite = id => setFavorite(items => items.includes(id) ? items.filter(x => x !== id) : [...items, id]);
  const suggestions = search.trim().length > 1 ? PRODUCTS.filter(p => `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase())).slice(0,5) : [];
  const cartCount = cart.reduce((n,i) => n+i.qty,0);
  const searchSubmit = e => { e.preventDefault(); window.location.href = `/shop/?search=${encodeURIComponent(search.trim())}`; };
  return <div className="site-shell"><div className="top-utility"><div className="wrap"><span><MapPin size={13}/> 1st Floor, Liberty Plaza, Kollupitiya</span><nav><a href="/phone-shop-liberty-plaza/">Store Locator</a><a href={`tel:${PHONE}`}>Call 070 748 4242</a><a href="/shop/">Shop</a></nav></div></div>
    <header className="site-header">
      <div className="wrap header-main">
        <a className="brand" href="/" aria-label="French Mobile home"><img src="/logo.png" alt="French Mobile"/></a>
        <form className="search-form" role="search" onSubmit={searchSubmit}>
          <Search className="search-leading" size={19}/>
          <input value={search} onChange={e => { setSearch(e.target.value); setSuggestOpen(true); }} onFocus={() => setSuggestOpen(true)} onBlur={() => setTimeout(() => setSuggestOpen(false), 150)} onKeyDown={e => { if (e.key === 'Escape') setSuggestOpen(false); }} placeholder="Search phones, brands, accessories..." aria-label="Search products" aria-expanded={suggestOpen && suggestions.length > 0} aria-controls="search-suggestions"/>
          {search && <button className="search-clear" type="button" aria-label="Clear search" onClick={() => { setSearch(''); setSuggestOpen(false); }}><X size={16}/></button>}
          <button className="search-submit" aria-label="Search" type="submit"><Search size={20}/></button>
          {suggestOpen && suggestions.length > 0 && <div className="suggestions" id="search-suggestions">{suggestions.map(p => <a key={p.id} href={productPath(p)}><img src={firstImage(p)} alt=""/><span>{p.name}<small>{p.brand}</small></span><strong>{money(p.price)}</strong></a>)}</div>}
        </form>
        <div className="header-actions"><a className="header-action desktop-action" href="/phone-shop-liberty-plaza/" aria-label="Store location"><MapPin/></a><a className="header-action desktop-action" href="/shop/" aria-label="Shop"><UserRound/></a><a className="header-action cart-link" href="/cart/" aria-label={`Cart with ${cartCount} items`}><ShoppingCart/><span className="cart-badge">{cartCount}</span><span className="cart-text">Cart <b>{money(cart.reduce((n,i)=>n+i.price*i.qty,0))}</b></span></a><button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu" aria-expanded={menuOpen}>{menuOpen ? <X/> : <Menu/>}</button></div>
      </div>
      <div className="nav-bar"><div className="wrap nav-inner"><a className="all-dept-link" href="/shop/"><Menu size={18}/> All Departments <ChevronDown size={15}/></a><nav className="desktop-nav"><a href="/">Home</a><a href="/shop/">Shop</a>{CATEGORIES.slice(0,5).map(c => <a key={c} href={categoryPath(c)}>{c}</a>)}<a href="/phone-shop-liberty-plaza/">Visit Us</a></nav><span className="nav-help"><Phone size={17}/> Need help? <b>070 748 4242</b></span></div></div>
      {menuOpen && <button className="mobile-menu-backdrop" type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}/>}
      <div className={`mobile-menu-panel ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen} inert={!menuOpen}><div className="mobile-menu-head"><span>Explore French Mobile</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={21}/></button></div><a href="/">Home</a><a href="/shop/">Shop all products</a><p>SHOP BY CATEGORY</p>{CATEGORIES.map(c => <a key={c} href={categoryPath(c)}>{c}<ChevronRight size={16}/></a>)}<div className="mobile-menu-contact"><a href="/phone-shop-liberty-plaza/"><MapPin size={17}/> Visit Liberty Plaza</a><a href={`tel:${PHONE}`}><Phone size={17}/> 070 748 4242</a></div></div>
    </header>
    {route.kind === 'home' && <HomeModern add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>}
    {(route.kind === 'shop' || route.kind === 'category') && <Listing route={route} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>}
    {route.kind === 'product' && <ProductModern product={route.product} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>}
    {route.kind === 'cart' && <CartPage cart={cart} updateCart={updateCart} removeCart={removeCart}/>}
    {route.kind === 'local' && <LocalPage place={route.place} add={add} favorite={favorite} toggleFavorite={toggleFavorite}/>}
    <footer className="footer"><div className="wrap footer-grid"><div><img className="footer-logo" src="/logo.png" alt="French Mobile"/><p>Your destination for mobile phones and everyday tech in Liberty Plaza, Colombo 03.</p><div className="socials"><a href="https://www.facebook.com/Frenchmobileshop/" aria-label="Facebook" target="_blank" rel="noreferrer"><Facebook size={19}/></a><a href="https://www.instagram.com/french_mobile_lk/" aria-label="Instagram" target="_blank" rel="noreferrer"><Instagram size={19}/></a></div></div><div><h3>Shop</h3>{CATEGORIES.map(c => <a key={c} href={categoryPath(c)}>{c}</a>)}</div><div><h3>Helpful links</h3><a href="/shop/">All products</a><a href="/phone-shop-kollupitiya/">Phone shop in Kollupitiya</a><a href="/phone-shop-liberty-plaza/">Visit Liberty Plaza</a><a href="/cart/">Your cart</a></div><div><h3>Contact us</h3><p>{ADDRESS}</p><a href={`tel:${PHONE}`}>070 748 4242</a><a href="mailto:frenchmobilelk@gmail.com">frenchmobilelk@gmail.com</a><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a></div></div><div className="footer-bottom wrap"><span>© {new Date().getFullYear()} French Mobile. All rights reserved.</span><span>Liberty Plaza · Kollupitiya · Colombo</span></div><div className="developer-footer wrap"><span className="developer-label">DEVELOPED BY</span><a className="developer-logo" href="https://www.hichweb.com/" target="_blank" rel="noreferrer"><HichMark/></a><div className="developer-details"><strong>HICH Web Development</strong><a href="https://www.hichweb.com/" target="_blank" rel="noreferrer">www.hichweb.com</a><a href="tel:0714112113">071 411 2113</a></div></div></footer>
    {notice && <div className="toast"><Check size={18}/>{notice}<a href="/cart/">View cart</a></div>}
    {snowSeason && <Snowfall/>}
    <div className="mobile-bottom"><a href="/"><Grid2X2/>Home</a><a href="/shop/"><Search/>Shop</a><a href="/phone-shop-liberty-plaza/"><MapPin/>Visit</a><a href="/cart/"><ShoppingCart/>Cart {cartCount > 0 && <b>{cartCount}</b>}</a></div>
  </div>;
}

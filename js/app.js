// ============================================================
//  ZWEI — app.js
//  Cart · API · Promo · Stock · Colors · Nav · Toast
// ============================================================

// ── Cart ─────────────────────────────────────────────────────
const Cart = {
  _key: 'zwei_cart',
  get()       { try { return JSON.parse(localStorage.getItem(this._key)) || []; } catch { return []; } },
  save(items) { localStorage.setItem(this._key, JSON.stringify(items)); this._updateBadge(); window.dispatchEvent(new CustomEvent('cart:updated')); },

  add(product, size, qty = 1, color = null) {
    const items = this.get();
    const idx   = items.findIndex(i => i.id === product.id && i.size === size && i.color === color);
    if (idx > -1) {
      items[idx].qty = Math.min(items[idx].qty + qty, 10);
    } else {
      // Use color-specific first image if available
      const colorObj = color && product.colors?.find(c => c.name === color);
      const image    = colorObj?.images?.[0] || product.images?.[0] || '';
      items.push({
        id: product.id, name: product.name, price: product.price,
        image, category: product.category, sub: product.sub,
        size, qty, color,
      });
    }
    this.save(items);
  },

  remove(id, size, color)         { this.save(this.get().filter(i => !(i.id===id && i.size===size && i.color===color))); },
  updateQty(id, size, color, qty) {
    const items = this.get();
    const idx   = items.findIndex(i => i.id===id && i.size===size && i.color===color);
    if (idx > -1) { if (qty < 1) items.splice(idx,1); else items[idx].qty = Math.min(qty,10); }
    this.save(items);
  },
  clear()    { this.save([]); },
  count()    { return this.get().reduce((s,i) => s+i.qty, 0); },
  subtotal() { return this.get().reduce((s,i) => s+i.price*i.qty, 0); },

  _updateBadge() {
    const c = this.count();
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = c;
      el.style.display = c ? 'flex' : 'none';
    });
  },
  init() { this._updateBadge(); }
};

// ── Promo ─────────────────────────────────────────────────────
const Promo = {
  _sessionKey: 'zwei_promo',
  _cacheKey:   'zwei_promo_data',

  // Load all promos from API (cached per session)
  async loadAll() {
    const cached = sessionStorage.getItem(this._cacheKey);
    if (cached) { try { return JSON.parse(cached); } catch {} }

    const isDemo = !CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL === 'YOUR_APPS_SCRIPT_URL_HERE';
    if (isDemo) {
      // Demo promo codes for testing
      const demo = {
        'ZWEI10':   { type:'percentage',    value:10,  appliesTo:'all',  label:'10% off everything' },
        'ZWEI50':   { type:'fixed',         value:50,  appliesTo:'all',  label:'50 EGP off' },
        'FREESHIP': { type:'free_delivery', value:0,   appliesTo:'all',  label:'Free Delivery' },
        'VIP20':    { type:'percentage',    value:20,  appliesTo:'all',  label:'VIP 20% off' },
      };
      sessionStorage.setItem(this._cacheKey, JSON.stringify(demo));
      return demo;
    }

    try {
      const res  = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getPromos`);
      const data = await res.json();
      const promos = data.promos || {};
      sessionStorage.setItem(this._cacheKey, JSON.stringify(promos));
      return promos;
    } catch(e) {
      console.warn('Could not load promos:', e);
      return {};
    }
  },

  // Validate code against cart items
  async validate(code, cartItems) {
    const promos = await this.loadAll();
    const upper  = code.trim().toUpperCase();
    const promo  = promos[upper];
    if (!promo) return { valid: false, message: 'Invalid promo code.' };

    // Check if applies to any cart item
    if (promo.appliesTo !== 'all' && Array.isArray(promo.appliesTo)) {
      const cartIds    = (cartItems || []).map(i => i.id.toString());
      const hasMatch   = promo.appliesTo.some(pid => cartIds.includes(pid.toString()));
      if (!hasMatch) {
        return { valid: false, message: 'This code doesn\'t apply to items in your cart.' };
      }
    }

    // Store applied promo
    const applied = { code: upper, ...promo };
    localStorage.setItem(this._sessionKey, JSON.stringify(applied));
    return { valid: true, ...applied };
  },

  get() {
    try { return JSON.parse(localStorage.getItem(this._sessionKey)); } catch { return null; }
  },
  clear() { localStorage.removeItem(this._sessionKey); },

  // Returns { discountAmount, freeDelivery, eligibleSubtotal }
  calculate(cartItems, subtotal, deliveryFee) {
    const p = this.get();
    if (!p) return { discountAmount: 0, freeDelivery: false, eligibleSubtotal: subtotal };

    // Calculate eligible subtotal (items the promo applies to)
    let eligibleSubtotal = subtotal;
    if (p.appliesTo !== 'all' && Array.isArray(p.appliesTo)) {
      eligibleSubtotal = (cartItems || [])
        .filter(i => p.appliesTo.includes(i.id.toString()))
        .reduce((s, i) => s + i.price * i.qty, 0);
    }

    if (p.type === 'percentage')    return { discountAmount: Math.round(eligibleSubtotal * p.value / 100), freeDelivery: false, eligibleSubtotal };
    if (p.type === 'fixed')         return { discountAmount: Math.min(p.value, eligibleSubtotal), freeDelivery: false, eligibleSubtotal };
    if (p.type === 'free_delivery') return { discountAmount: deliveryFee, freeDelivery: true, eligibleSubtotal };
    return { discountAmount: 0, freeDelivery: false, eligibleSubtotal };
  }
};

// ── Stock helpers (separate columns) ─────────────────────────
function getSizeStock(product, size) {
  if (!product.stock) return 0;
  return Number(product.stock[size]) || 0;
}
function isSizeInStock(product, size) { return getSizeStock(product, size) > 0; }
function totalStock(product) {
  if (!product.stock) return 0;
  return Object.values(product.stock).reduce((s,v) => s + Number(v||0), 0);
}

// ── Color helpers ─────────────────────────────────────────────
// Normalise images field: sheet returns comma-separated string; demo uses array.
function normaliseColorImages(colors) {
  if (!Array.isArray(colors)) return [];
  return colors.map(c => ({
    ...c,
    images: Array.isArray(c.images)
      ? c.images
      : (c.images ? c.images.split(',').map(u => u.trim()).filter(Boolean) : [])
  }));
}

function getProductImages(product, colorName) {
  const colors = normaliseColorImages(product.colors);
  if (!colorName || !colors.length) return product.images || [];
  const col = colors.find(c => c.name === colorName);
  return col?.images?.length ? col.images : product.images || [];
}

// ── API ───────────────────────────────────────────────────────
const API = {
  _cache:   null,
  _pending: null,

  async getProducts() {
    if (this._cache)   return this._cache;
    if (this._pending) return this._pending;

    const isDemo = !CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL === 'YOUR_APPS_SCRIPT_URL_HERE';
    if (isDemo) { this._cache = this._demoProducts(); return this._cache; }

    this._pending = fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getProducts`)
      .then(r => r.json())
      .then(data => {
        // Normalise color images field (sheet returns comma-string, we need array)
        const products = (data.products || []).map(p => ({
          ...p,
          colors: normaliseColorImages(p.colors || [])
        }));
        this._cache   = products;
        this._pending = null;
        return this._cache;
      })
      .catch(e => {
        console.warn('API error, using demo:', e);
        this._pending = null;
        this._cache   = this._demoProducts();
        return this._cache;
      });
    return this._pending;
  },

  async submitOrder(payload) {
    const isDemo = !CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL === 'YOUR_APPS_SCRIPT_URL_HERE';
    if (isDemo) {
      await new Promise(r => setTimeout(r, 900));
      return { success: true, orderId: 'ZWEI-DEMO-' + Date.now().toString(36).toUpperCase() };
    }
    const body = 'data=' + encodeURIComponent(JSON.stringify(payload));
    try {
      const res  = await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
      const text = await res.text();
      try { return JSON.parse(text); } catch { return { success: true, orderId: payload.orderId }; }
    } catch(e) {
      throw new Error('Network error: ' + e.message);
    }
  },

  async submitCustomOrder(payload) { return this.submitOrder({ ...payload, type: 'custom' }); },
  invalidateCache() { this._cache = null; },

  _demoProducts() {
    const t1 = 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?w=600&q=80';
    const t2 = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80';
    const t3 = 'https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=600&q=80';
    const p1 = 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80';
    const p2 = 'https://images.unsplash.com/photo-1475178626620-a4d074967452?w=600&q=80';
    const s1 = 'https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=600&q=80';
    return [
      { id:'t1', name:'Shadow Oversized Tee', category:'tshirts', sub:'oversized', price:420,
        stock:{S:8,M:12,L:10,XL:5,XXL:3},
        colors:[
          { name:'Black',  hex:'#111110', images:[t1,t2] },
          { name:'White',  hex:'#F0EDE6', images:[t3,t1] },
          { name:'Washed', hex:'#8A8278', images:[t2,t3] },
        ],
        images:[t1,t2], description:'Drop-shoulder cut with raw hem. Heavyweight 320gsm cotton.', material:'100% Egyptian Cotton, 320gsm' },
      { id:'t2', name:'Noir Box Tee', category:'tshirts', sub:'box_fit', price:380,
        stock:{S:0,M:6,L:8,XL:4,XXL:0},
        colors:[
          { name:'Black', hex:'#111110', images:[t2,t1] },
          { name:'Cream', hex:'#DDD5C0', images:[t1,t2] },
        ],
        images:[t2,t1], description:'Clean boxy silhouette. Double-stitched seams.', material:'100% Combed Cotton, 280gsm' },
      { id:'t3', name:'Archive Regular Tee', category:'tshirts', sub:'regular', price:310,
        stock:{S:15,M:20,L:12,XL:8,XXL:4},
        colors:[
          { name:'Black',  hex:'#111110', images:[t1,t3] },
          { name:'White',  hex:'#F0EDE6', images:[t3,t1] },
          { name:'Sand',   hex:'#C4B49A', images:[t2,t3] },
          { name:'Slate',  hex:'#6A7A8A', images:[t3,t2] },
        ],
        images:[t1,t3], description:'Classic regular fit. Timeless silhouette.', material:'100% Ring-spun Cotton, 260gsm' },
      { id:'t4', name:'Void Oversized Tee', category:'tshirts', sub:'oversized', price:440,
        stock:{S:0,M:0,L:0,XL:0,XXL:0},
        colors:[ { name:'Black', hex:'#111110', images:[t2,t1] } ],
        images:[t2,t1], description:'Extra elongated body. Statement washed finish.', material:'100% Egyptian Cotton, 320gsm' },
      { id:'p1', name:'Phantom Wide Leg', category:'pants', sub:'wide_leg', price:650,
        stock:{S:5,M:10,L:8,XL:4,XXL:2},
        colors:[
          { name:'Black', hex:'#111110', images:[p1,p2] },
          { name:'Khaki', hex:'#8B7D5E', images:[p2,p1] },
        ],
        images:[p1,p2], description:'Relaxed wide-leg. Elasticated waistband with drawstring.', material:'80% Cotton, 20% Polyester' },
      { id:'p2', name:'Carbon Wide Leg', category:'pants', sub:'wide_leg', price:680,
        stock:{S:3,M:5,L:6,XL:2,XXL:0},
        colors:[ { name:'Carbon', hex:'#2A2A28', images:[p2,p1] } ],
        images:[p2,p1], description:'Heavy twill wide-leg. Side and back pockets.', material:'100% Cotton Twill, 340gsm' },
      { id:'p3', name:'Static Shorts', category:'pants', sub:'shorts', price:350,
        stock:{S:10,M:14,L:12,XL:7,XXL:3},
        colors:[
          { name:'Black', hex:'#111110', images:[s1,p1] },
          { name:'Olive', hex:'#5A6040', images:[p1,s1] },
        ],
        images:[s1,p1], description:'Mid-length with side slits. Elastic waist.', material:'100% Cotton, 240gsm' },
      { id:'p4', name:'Ash Shorts', category:'pants', sub:'shorts', price:370,
        stock:{S:6,M:9,L:7,XL:3,XXL:0},
        colors:[ { name:'Ash', hex:'#6A6A68', images:[p1,s1] } ],
        images:[p1,s1], description:'Vintage-washed finish. Relaxed all-day comfort.', material:'100% Washed Cotton, 240gsm' },
    ];
  }
};

// ── Toast ─────────────────────────────────────────────────────
function showToast(msg, duration = 2800) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), duration);
}

function formatPrice(amt) { return amt.toLocaleString('en-EG') + ' ' + t('misc.egp'); }

function genOrderId() {
  return 'ZWEI-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).slice(2,5).toUpperCase();
}

function buildGovSelect(selectEl) {
  const lang = getLang();
  selectEl.innerHTML = `<option value="">${t('checkout.select_gov')}</option>`;
  for (const [key, g] of Object.entries(CONFIG.DELIVERY)) {
    const label = lang==='ar' ? g.label_ar : lang==='de' ? g.label_de : g.label_en;
    const opt   = document.createElement('option');
    opt.value       = key;
    opt.textContent = label + ' — ' + g.fee + ' EGP';
    selectEl.appendChild(opt);
  }
}

// ── Nav init ──────────────────────────────────────────────────
function initNav() {
  Cart.init();
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setLang(btn.dataset.lang);
      document.querySelectorAll('.gov-select').forEach(s => buildGovSelect(s));
    });
  });
  const ham    = document.querySelector('.nav__hamburger');
  const drawer = document.querySelector('.nav__drawer');
  if (ham && drawer) {
    ham.addEventListener('click', () => { ham.classList.toggle('open'); drawer.classList.toggle('open'); });
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { ham.classList.remove('open'); drawer.classList.remove('open'); }));
  }
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(a => a.classList.toggle('active', a.getAttribute('href')===path));
  applyLang();
}

// ── Shop card builder ─────────────────────────────────────────
function buildProductCard(p) {
  const subLabel  = { oversized:'OVERSIZED', box_fit:'BOX FIT', regular:'REGULAR', wide_leg:'WIDE LEG', shorts:'SHORTS' }[p.sub] || (p.sub||'').toUpperCase();
  const total     = totalStock(p);
  const oos       = total <= 0;
  const hasColors = p.colors?.length > 0;
  const colors    = normaliseColorImages(p.colors || []);

  // Color dots HTML
  const colorDots = hasColors
    ? '<div class="shop-card__colors">' +
        colors.map(c =>
          `<span class="shop-card__color-dot" style="background:${c.hex};" title="${c.name}"></span>`
        ).join('') +
      '</div>'
    : '';

  const card = document.createElement('div');
  card.className = 'shop-card' + (oos ? ' shop-card--oos' : '');
  card.dataset.id = p.id;
  card.innerHTML = `
    <div class="shop-card__img">
      <img src="${p.images?.[0]||''}" alt="${p.name}" loading="lazy">
      ${oos ? `<div class="shop-card__sold-out"><span>SOLD OUT</span></div>` : ''}
      <div class="shop-card__badge">${subLabel}</div>
    </div>
    <div class="shop-card__body">
      <div class="shop-card__cat">${t('categories.'+p.category)}</div>
      <div class="shop-card__name">${p.name}</div>
      <div class="shop-card__foot">
        <span class="shop-card__price">${p.price.toLocaleString('en-EG')}<span class="shop-card__cur"> ${t('misc.egp')}</span></span>
        ${colorDots}
        ${!oos ? '<span class="shop-card__arrow">→</span>' : ''}
      </div>
    </div>`;
  card.addEventListener('click', () => location.href = 'product.html?id=' + p.id);
  return card;
}

function buildSkeletons(container, count = 6) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    container.insertAdjacentHTML('beforeend', `
      <div class="shop-card">
        <div class="skeleton" style="aspect-ratio:3/4;width:100%;"></div>
        <div style="padding:14px 16px 18px;display:flex;flex-direction:column;gap:8px;">
          <div class="skeleton" style="height:9px;width:35%;border-radius:2px;"></div>
          <div class="skeleton" style="height:18px;width:75%;border-radius:2px;"></div>
          <div class="skeleton" style="height:12px;width:28%;border-radius:2px;"></div>
        </div>
      </div>`);
  }
}

document.addEventListener('DOMContentLoaded', initNav);

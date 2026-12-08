'use strict';

const $ = (id) => document.getElementById(id);
const money = (n) => `${Number(n).toFixed(3)} BHD`;
const round3 = (n) => Math.round(n * 1000) / 1000;

/* =========================================================
   Brand metadata
   ========================================================= */

const BRANDS = {
  fashion: {
    name: 'NJ Fashion',
    tag: 'Abayas · Kaftans · Scarves',
    line: 'Modest silhouettes cut for the Gulf — abayas, kaftans and scarves in quiet, expensive colours.',
    hero: 'assets/nj-fashion-hero.jpg',
    accent: 0xf0c979,
    css: 'house-fashion',
  },
  baby: {
    name: 'NJ Baby',
    tag: 'Onesies · Blankets · Keepsakes',
    line: 'Soft cotton and warm light for the smallest member of the house.',
    hero: 'assets/nj-baby-hero.jpg',
    accent: 0xa9c7ae,
    css: 'house-baby',
  },
  bites: {
    name: 'NJ Bites',
    tag: 'Dates · Sweets · Coffee',
    line: 'Medjool dates, house sweets and Bahraini coffee sets — the taste of the majlis.',
    hero: 'assets/nj-bites-hero.jpg',
    accent: 0xe08a55,
    css: 'house-bites',
  },
};

const BRAND_ORDER = ['fashion', 'baby', 'bites'];
const BRAND_X = [-5.1, 0, 5.1];

const ICONS = [
  ['abaya', 'Abaya'],
  ['kaftan', 'Kaftan'],
  ['scarf', 'Scarf'],
  ['bag', 'Bag'],
  ['onesie', 'Onesie'],
  ['blanket', 'Blanket'],
  ['rattle', 'Rattle'],
  ['bassinet', 'Bassinet'],
  ['dates', 'Dates box'],
  ['sweet', 'Sweet'],
  ['coffee', 'Coffee set'],
  ['honey', 'Honey jar'],
];
const ICON_IDS = new Set(ICONS.map(([id]) => id));

const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Noor Abaya', brand: 'fashion', price: 48.0, tag: 'Signature', icon: 'abaya', featured: true, desc: 'Weightless black crepe, hand-finished gold trim at the cuffs.' },
  { id: 'p2', name: 'Sahara Kaftan', brand: 'fashion', price: 36.5, tag: 'New', icon: 'kaftan', featured: true, desc: 'Sand-washed silk kaftan with a hand-knotted belt.' },
  { id: 'p3', name: 'Pearl Scarf Set', brand: 'fashion', price: 12.0, tag: '', icon: 'scarf', featured: false, desc: 'Three gauze scarves in pearl, tea rose and warm ivory.' },
  { id: 'p4', name: 'Majlis Tote', brand: 'fashion', price: 22.0, tag: '', icon: 'bag', featured: false, desc: 'Structured leather tote with a woven palm panel.' },
  { id: 'p5', name: 'Cloud Onesie', brand: 'baby', price: 8.5, tag: 'Best seller', icon: 'onesie', featured: true, desc: 'Brushed cotton onesie with pearl snaps.' },
  { id: 'p6', name: 'Moonlight Blanket', brand: 'baby', price: 14.0, tag: '', icon: 'blanket', featured: true, desc: 'A double-layer blanket in milk and sage, edged in gold thread.' },
  { id: 'p7', name: 'Little Dhow Rattle', brand: 'baby', price: 6.5, tag: '', icon: 'rattle', featured: false, desc: 'Beech rattle with a little dhow engraving.' },
  { id: 'p8', name: 'Dream Bassinet', brand: 'baby', price: 79.0, tag: 'House piece', icon: 'bassinet', featured: false, desc: 'Woven bassinet with a linen canopy and gold stand.' },
  { id: 'p9', name: 'Medjool Gold Box', brand: 'bites', price: 15.0, tag: 'Signature', icon: 'dates', featured: true, desc: 'Twelve jumbo Medjool dates, packed in a gold keepsake box.' },
  { id: 'p10', name: 'Pistachio Halwa', brand: 'bites', price: 9.5, tag: 'New', icon: 'sweet', featured: true, desc: 'House halwa with slow-roasted pistachio.' },
  { id: 'p11', name: 'Dallah Coffee Set', brand: 'bites', price: 18.0, tag: '', icon: 'coffee', featured: false, desc: 'Brass dallah with two finjan cups and a cardamom bowl.' },
  { id: 'p12', name: 'Sidr Honey Jar', brand: 'bites', price: 11.0, tag: '', icon: 'honey', featured: false, desc: 'Raw Bahraini sidr honey, 500 g.' },
];

const DEFAULT_SETTINGS = {
  whatsapp: '',
  phone: '',
  email: '',
  instagram: '',
  address: 'Manama · Bahrain',
  hours: 'Daily · 10:00 – 22:00',
};

const LS = {
  products: 'njc_products_v1',
  orders: 'njc_orders_v1',
  settings: 'njc_settings_v1',
  cart: 'njc_cart_v1',
  pass: 'njc_pass_v1',
};
const SESSION_KEY = 'njc_admin_v1';
const ADMIN_USER = 'admin';
const DEFAULT_PASSWORD = 'NJtemple#2026';

/* =========================================================
   Storage
   ========================================================= */

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep working in memory */
  }
}

let products = readJSON(LS.products, null);
if (!Array.isArray(products)) {
  products = DEFAULT_PRODUCTS.map((p) => ({ ...p }));
  writeJSON(LS.products, products);
}

let orders = readJSON(LS.orders, null);
if (!Array.isArray(orders)) {
  orders = [];
  writeJSON(LS.orders, orders);
}

let settings = { ...DEFAULT_SETTINGS, ...(readJSON(LS.settings, {}) || {}) };

let cart = readJSON(LS.cart, {}) || {};
for (const id of Object.keys(cart)) {
  if (!products.some((p) => p.id === id)) delete cart[id];
}

let adminUnlocked = false;
try {
  adminUnlocked = sessionStorage.getItem(SESSION_KEY) === '1';
} catch { /* ignore */ }

/* =========================================================
   Hashing
   ========================================================= */

function fnv(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `fnv:${h.toString(16).padStart(8, '0')}`;
}

async function hashText(text) {
  try {
    if (globalThis.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      return `sha256:${hex}`;
    }
  } catch { /* fall through */ }
  return fnv(text);
}

let storedPasswordHash = localStorage.getItem(LS.pass);

async function ensurePassword() {
  if (!storedPasswordHash) {
    storedPasswordHash = await hashText(DEFAULT_PASSWORD);
    try {
      localStorage.setItem(LS.pass, storedPasswordHash);
    } catch { /* ignore */ }
  }
  return storedPasswordHash;
}

async function checkPassword(candidate) {
  const current = await ensurePassword();
  return (await hashText(candidate)) === current;
}

/* =========================================================
   Small DOM helpers
   ========================================================= */

const SVG_NS = 'http://www.w3.org/2000/svg';

function iconSvg(name, cls) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#ic-${ICON_IDS.has(name) ? name : 'bag'}`);
  svg.append(use);
  return svg;
}

let toastTimer = 0;
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function note(el, text, kind) {
  el.textContent = text || '';
  el.classList.remove('ok', 'error');
  if (kind) el.classList.add(kind);
}

function brandName(brand) {
  return BRANDS[brand]?.name || 'NJ Center';
}

function setHidden(id, hidden) {
  const el = $(id);
  if (el) el.hidden = hidden;
}

function overlayOpen() {
  return ['brandPanel', 'cartDrawer', 'gate', 'admin', 'productEditor', 'visitModal']
    .some((id) => !$(id).hidden);
}

/* =========================================================
   Products grid (brand panel)
   ========================================================= */

let currentBrand = null;

function productCard(product) {
  const card = document.createElement('article');
  card.className = 'product';

  const art = document.createElement('div');
  art.className = `product-art ${BRANDS[product.brand]?.css || ''}`;
  if (product.tag) {
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = product.tag;
    art.append(badge);
  }
  art.append(iconSvg(product.icon, 'art'));
  if (product.image) {
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = '';
    img.loading = 'lazy';
    art.append(img);
  }

  const body = document.createElement('div');
  body.className = 'product-body';

  const house = document.createElement('span');
  house.className = 'product-house';
  house.textContent = brandName(product.brand);

  const title = document.createElement('h3');
  title.textContent = product.name;

  const desc = document.createElement('p');
  desc.className = 'product-desc';
  desc.textContent = product.desc || '';

  const buy = document.createElement('div');
  buy.className = 'product-buy';
  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = money(product.price);
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'add';
  add.dataset.add = product.id;
  add.textContent = 'Add to cart';
  buy.append(price, add);

  body.append(house, title, desc, buy);
  card.append(art, body);
  return card;
}

function renderBrandGrid(brand) {
  const grid = $('productGrid');
  grid.replaceChildren();
  const list = products
    .filter((p) => p.brand === brand)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
  for (const product of list) grid.append(productCard(product));
  setHidden('emptyGrid', list.length > 0);
  $('brandCount').textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
}

function openBrand(brand) {
  const meta = BRANDS[brand];
  if (!meta) return;
  currentBrand = brand;

  $('brandHero').style.backgroundImage = `url("${meta.hero}")`;
  $('brandTag').textContent = meta.tag;
  $('brandTitle').textContent = meta.name;
  $('brandLine').textContent = meta.line;
  renderBrandGrid(brand);

  $('brandPanel').hidden = false;
  $('brandPanel').scrollTop = 0;
  templeCtl?.focus(brand);
}

function closeBrand() {
  $('brandPanel').hidden = true;
  currentBrand = null;
  templeCtl?.focus(null);
}

/* =========================================================
   Cart
   ========================================================= */

function cartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === id), qty }))
    .filter((row) => row.product && row.qty > 0);
}

function cartTotal() {
  return round3(cartEntries().reduce((sum, row) => sum + row.product.price * row.qty, 0));
}

function cartCount() {
  return cartEntries().reduce((sum, row) => sum + row.qty, 0);
}

function saveCart() {
  writeJSON(LS.cart, cart);
  updateCartBadge();
}

function updateCartBadge() {
  $('cartCount').textContent = String(cartCount());
}

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  toast(`${product.name} added to the cart.`);
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const list = $('cartItems');
  list.replaceChildren();
  const entries = cartEntries();

  for (const { product, qty } of entries) {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const thumb = document.createElement('div');
    thumb.className = `cart-thumb ${BRANDS[product.brand]?.css || ''}`;
    thumb.append(iconSvg(product.icon));

    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = product.name;
    const meta = document.createElement('p');
    meta.textContent = `${brandName(product.brand)} · ${money(product.price)}`;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'cart-remove';
    remove.dataset.rm = product.id;
    remove.textContent = 'Remove';
    info.append(title, meta, remove);

    const qtyBox = document.createElement('div');
    qtyBox.className = 'qty';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.dataset.dec = product.id;
    minus.textContent = '−';
    minus.setAttribute('aria-label', `One less ${product.name}`);
    const count = document.createElement('span');
    count.textContent = String(qty);
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.dataset.inc = product.id;
    plus.textContent = '+';
    plus.setAttribute('aria-label', `One more ${product.name}`);
    qtyBox.append(minus, count, plus);

    row.append(thumb, info, qtyBox);
    list.append(row);
  }

  $('cartEmpty').hidden = entries.length > 0;
  $('cartTotal').textContent = money(cartTotal());
  $('checkoutNote').textContent = settings.whatsapp
    ? 'One order across all three houses — placing it opens WhatsApp so the team can confirm.'
    : 'One order across all three houses. No account needed — the team will call to confirm.';
  updateCartBadge();
}

function openCart() {
  renderCart();
  $('cartDrawer').hidden = false;
}

function closeCart() {
  $('cartDrawer').hidden = true;
}

/* =========================================================
   Orders & checkout
   ========================================================= */

function newOrderId() {
  const stamp = String(Date.now()).slice(-6);
  return `NJC-${stamp}`;
}

function orderWhatsAppLink(order) {
  const digits = String(settings.whatsapp || '').replace(/\D/g, '');
  if (digits.length < 7) return null;
  const lines = [
    `NJ Center order ${order.id}`,
    ...order.items.map((it) => `${it.qty} × ${it.name} — ${money(it.price * it.qty)}`),
    `Total: ${money(order.total)}`,
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
  ];
  if (order.area) lines.push(`Area: ${order.area}`);
  if (order.note) lines.push(`Note: ${order.note}`);
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function placeOrder(event) {
  event.preventDefault();
  const entries = cartEntries();
  const formNote = $('checkoutNote');
  if (!entries.length) {
    note(formNote, 'Your cart is empty — add a piece first.', 'error');
    return;
  }

  const name = $('coName').value.trim();
  const phone = $('coPhone').value.trim();
  if (!name || !phone) {
    note(formNote, 'Name and phone are needed so the team can confirm.', 'error');
    return;
  }

  const order = {
    id: newOrderId(),
    at: new Date().toISOString(),
    status: 'new',
    name,
    phone,
    area: $('coArea').value.trim(),
    note: $('coNote').value.trim(),
    items: entries.map(({ product, qty }) => ({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: product.price,
      qty,
    })),
    total: cartTotal(),
  };

  orders.unshift(order);
  writeJSON(LS.orders, orders);
  cart = {};
  saveCart();
  renderCart();
  renderAdminOrders();
  updateOrderBadge();

  const link = orderWhatsAppLink(order);
  if (link) window.open(link, '_blank', 'noopener');
  note(
    formNote,
    link
      ? `Order ${order.id} placed — WhatsApp is open for confirmation.`
      : `Order ${order.id} placed. The team will call ${phone}.`,
    'ok',
  );
  $('coArea').value = '';
  $('coNote').value = '';
  toast(`Order ${order.id} placed.`);
}

function updateOrderBadge() {
  const fresh = orders.filter((o) => o.status === 'new').length;
  const badge = $('orderBadge');
  if (badge) badge.textContent = String(fresh);
}

function orderSummaryLine() {
  const live = orders.filter((o) => o.status !== 'cancelled');
  const revenue = round3(live.reduce((sum, o) => sum + o.total, 0));
  return `${orders.length} order${orders.length === 1 ? '' : 's'} · ${money(revenue)} live`;
}

/* =========================================================
   Visit modal
   ========================================================= */

function openVisit() {
  const list = $('visitList');
  list.replaceChildren();
  const rows = [
    ['WhatsApp', settings.whatsapp],
    ['Phone', settings.phone],
    ['Email', settings.email],
    ['Instagram', settings.instagram],
    ['Address', settings.address],
    ['Hours', settings.hours],
  ];
  for (const [label, value] of rows) {
    if (!value) continue;
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  }
  $('visitModal').hidden = false;
}

/* =========================================================
   Admin: login
   ========================================================= */

function openGate() {
  $('loginNote').textContent = '';
  $('loginPass').value = '';
  $('gate').hidden = false;
  setTimeout(() => $('loginPass').focus(), 60);
}

async function handleLogin(event) {
  event.preventDefault();
  const user = $('loginUser').value.trim().toLowerCase();
  const pass = $('loginPass').value;
  const formNote = $('loginNote');

  if (user !== ADMIN_USER) {
    note(formNote, 'Only the single admin account can sign in.', 'error');
    return;
  }
  const ok = await checkPassword(pass);
  if (!ok) {
    note(formNote, 'That password does not match the admin account.', 'error');
    return;
  }

  adminUnlocked = true;
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch { /* ignore */ }
  $('gate').hidden = true;
  $('loginPass').value = '';
  openAdmin();
  toast('Signed in as admin.');
}

function openAdmin() {
  renderAdminProducts();
  renderAdminOrders();
  fillSettings();
  switchTab('products');
  $('admin').hidden = false;
  $('admin').scrollTop = 0;
}

function closeAdmin() {
  $('admin').hidden = true;
}

function logoutAdmin() {
  adminUnlocked = false;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
  closeAdmin();
  toast('Signed out.');
}

/* =========================================================
   Admin: products
   ========================================================= */

function renderAdminProducts() {
  const wrap = $('adminProducts');
  wrap.replaceChildren();
  const filter = $('adminBrandFilter').value;
  const list = products
    .filter((p) => filter === 'all' || p.brand === filter)
    .sort((a, b) => BRAND_ORDER.indexOf(a.brand) - BRAND_ORDER.indexOf(b.brand) || a.name.localeCompare(b.name));

  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No products here yet. Add the first one.';
    wrap.append(empty);
    return;
  }

  for (const product of list) {
    const row = document.createElement('div');
    row.className = 'admin-row';

    const thumb = document.createElement('div');
    thumb.className = `thumb ${BRANDS[product.brand]?.css || ''}`;
    thumb.append(iconSvg(product.icon));

    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = product.name;
    const meta = document.createElement('p');
    meta.textContent = `${brandName(product.brand)}${product.tag ? ` · ${product.tag}` : ''}${product.featured ? ' · featured' : ''}`;
    info.append(title, meta);

    const price = document.createElement('span');
    price.className = 'price';
    price.textContent = money(product.price);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.dataset.edit = product.id;
    edit.textContent = 'Edit';
    const del = document.createElement('button');
    del.type = 'button';
    del.dataset.del = product.id;
    del.textContent = 'Delete';
    actions.append(edit, del);

    row.append(thumb, info, price, actions);
    wrap.append(row);
  }
}

function removeProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  if (!window.confirm(`Remove "${product.name}" from the catalogue?`)) return;
  products = products.filter((p) => p.id !== id);
  writeJSON(LS.products, products);
  delete cart[id];
  saveCart();
  renderAdminProducts();
  if (currentBrand) renderBrandGrid(currentBrand);
  toast('Product removed.');
}

let editingProductId = null;

function openEditor(id) {
  editingProductId = id || null;
  const product = id ? products.find((p) => p.id === id) : null;

  $('editorTitle').textContent = product ? 'Edit product' : 'Add product';
  $('prodId').value = product?.id || '';
  $('prodName').value = product?.name || '';
  $('prodBrand').value = product?.brand || (currentBrand || 'fashion');
  $('prodPrice').value = product ? product.price.toFixed(3) : '';
  $('prodTag').value = product?.tag || '';
  $('prodDesc').value = product?.desc || '';
  $('prodIcon').value = product?.icon || 'abaya';
  $('prodImage').value = product?.image || '';
  $('prodFeatured').checked = Boolean(product?.featured);
  $('productNote').textContent = '';
  $('productEditor').hidden = false;
  setTimeout(() => $('prodName').focus(), 60);
}

function saveProduct(event) {
  event.preventDefault();
  const formNote = $('productNote');

  const name = $('prodName').value.trim();
  const brand = $('prodBrand').value;
  const price = Number($('prodPrice').value);
  if (!name) return note(formNote, 'Give the piece a name.', 'error');
  if (!BRANDS[brand]) return note(formNote, 'Choose a house.', 'error');
  if (!Number.isFinite(price) || price < 0) return note(formNote, 'Price must be a number in BHD.', 'error');

  const icon = ICON_IDS.has($('prodIcon').value) ? $('prodIcon').value : 'bag';
  const payload = {
    id: editingProductId || `p${Date.now()}`,
    name,
    brand,
    price: round3(price),
    tag: $('prodTag').value.trim(),
    desc: $('prodDesc').value.trim(),
    icon,
    image: $('prodImage').value.trim(),
    featured: $('prodFeatured').checked,
  };

  if (editingProductId) {
    products = products.map((p) => (p.id === editingProductId ? payload : p));
  } else {
    products.push(payload);
  }
  writeJSON(LS.products, products);
  $('productEditor').hidden = true;
  renderAdminProducts();
  if (currentBrand) renderBrandGrid(currentBrand);
  toast(editingProductId ? 'Product updated.' : 'Product added.');
  editingProductId = null;
}

/* =========================================================
   Admin: orders
   ========================================================= */

const STATUSES = [
  ['new', 'New'],
  ['confirmed', 'Confirmed'],
  ['delivered', 'Delivered'],
  ['cancelled', 'Cancelled'],
];

function renderAdminOrders() {
  const wrap = $('adminOrders');
  if (!wrap) return;
  wrap.replaceChildren();
  $('orderSummary').textContent = orderSummaryLine();

  if (!orders.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No orders yet. They land here the moment a customer checks out.';
    wrap.append(empty);
    return;
  }

  for (const order of orders) {
    const card = document.createElement('article');
    card.className = 'order-card';

    const top = document.createElement('div');
    top.className = 'order-top';
    const id = document.createElement('b');
    id.textContent = order.id;
    const when = document.createElement('span');
    when.className = 'order-meta';
    when.textContent = new Date(order.at).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    top.append(id, when);

    const meta = document.createElement('p');
    meta.className = 'order-meta';
    meta.textContent = [
      order.name,
      order.phone,
      order.area,
      order.note,
    ].filter(Boolean).join(' · ');

    const items = document.createElement('div');
    items.className = 'order-items';
    for (const it of order.items) {
      const line = document.createElement('span');
      const left = document.createElement('span');
      left.textContent = `${it.qty} × ${it.name}`;
      const right = document.createElement('span');
      right.textContent = money(it.price * it.qty);
      line.append(left, right);
      items.append(line);
    }

    const foot = document.createElement('div');
    foot.className = 'order-foot';
    const select = document.createElement('select');
    select.dataset.order = order.id;
    select.setAttribute('aria-label', `Status for order ${order.id}`);
    for (const [value, label] of STATUSES) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = label;
      if (order.status === value) opt.selected = true;
      select.append(opt);
    }
    const total = document.createElement('span');
    total.className = 'order-total';
    total.textContent = money(order.total);
    foot.append(select, total);

    card.append(top, meta, items, foot);
    wrap.append(card);
  }
  updateOrderBadge();
}

function setOrderStatus(id, status) {
  const order = orders.find((o) => o.id === id);
  if (!order || !STATUSES.some(([value]) => value === status)) return;
  order.status = status;
  writeJSON(LS.orders, orders);
  renderOrderSummaryOnly();
  updateOrderBadge();
  toast(`Order ${id} marked ${status}.`);
}

function renderOrderSummaryOnly() {
  $('orderSummary').textContent = orderSummaryLine();
}

/* =========================================================
   Admin: settings & password
   ========================================================= */

function fillSettings() {
  $('setWhatsapp').value = settings.whatsapp || '';
  $('setPhone').value = settings.phone || '';
  $('setEmail').value = settings.email || '';
  $('setInstagram').value = settings.instagram || '';
  $('setAddress').value = settings.address || '';
  $('setHours').value = settings.hours || '';
  $('settingsNote').textContent = '';
  $('passwordNote').textContent = '';
}

function saveSettings(event) {
  event.preventDefault();
  settings = {
    whatsapp: $('setWhatsapp').value.trim(),
    phone: $('setPhone').value.trim(),
    email: $('setEmail').value.trim(),
    instagram: $('setInstagram').value.trim(),
    address: $('setAddress').value.trim(),
    hours: $('setHours').value.trim(),
  };
  writeJSON(LS.settings, settings);
  note($('settingsNote'), 'Settings saved. Visit and checkout use them instantly.', 'ok');
  toast('Settings saved.');
}

async function changePassword(event) {
  event.preventDefault();
  const formNote = $('passwordNote');
  const current = $('pwCurrent').value;
  const next = $('pwNew').value;

  if (!(await checkPassword(current))) {
    return note(formNote, 'The current password is not correct.', 'error');
  }
  if (next.length < 8) {
    return note(formNote, 'Use at least 8 characters for the new password.', 'error');
  }

  storedPasswordHash = await hashText(next);
  try {
    localStorage.setItem(LS.pass, storedPasswordHash);
  } catch { /* ignore */ }
  $('pwCurrent').value = '';
  $('pwNew').value = '';
  note(formNote, 'Password updated. Use it the next time you sign in.', 'ok');
  toast('Admin password updated.');
}

/* =========================================================
   Tabs
   ========================================================= */

function switchTab(tab) {
  document.querySelectorAll('.tabs button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('[data-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tab;
  });
  if (tab === 'orders') renderAdminOrders();
}

/* =========================================================
   Intro & overlays
   ========================================================= */

let entered = false;

function enterTemple() {
  if (entered) return;
  entered = true;
  const intro = $('intro');
  intro.classList.add('gone');
  setTimeout(() => {
    intro.hidden = true;
  }, 950);
  $('topbar').hidden = false;
  $('footer').hidden = false;
  $('hallHint').hidden = false;
  templeCtl?.enter();
}

function closeTopOverlay() {
  if (!$('productEditor').hidden) return setHidden('productEditor', true);
  if (!$('visitModal').hidden) return setHidden('visitModal', true);
  if (!$('gate').hidden) return setHidden('gate', true);
  if (!$('admin').hidden) return closeAdmin();
  if (!$('cartDrawer').hidden) return closeCart();
  if (!$('brandPanel').hidden) return closeBrand();
}

/* =========================================================
   Wire up UI
   ========================================================= */

// Icon choices in the product editor
for (const [value, label] of ICONS) {
  const opt = document.createElement('option');
  opt.value = value;
  opt.textContent = label;
  $('prodIcon').append(opt);
}

$('enterBtn').addEventListener('click', enterTemple);

document.querySelectorAll('[data-brand]').forEach((btn) => {
  btn.addEventListener('click', () => openBrand(btn.dataset.brand));
});

$('brandClose').addEventListener('click', closeBrand);
$('cartBtn').addEventListener('click', openCart);
$('cartClose').addEventListener('click', closeCart);
$('visitBtn').addEventListener('click', openVisit);
$('visitFooter').addEventListener('click', openVisit);

$('productGrid').addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-add]');
  if (btn) addToCart(btn.dataset.add);
});

$('cartItems').addEventListener('click', (event) => {
  const inc = event.target.closest('button[data-inc]');
  if (inc) return changeQty(inc.dataset.inc, 1);
  const dec = event.target.closest('button[data-dec]');
  if (dec) return changeQty(dec.dataset.dec, -1);
  const rm = event.target.closest('button[data-rm]');
  if (rm) return removeFromCart(rm.dataset.rm);
});

$('checkoutForm').addEventListener('submit', placeOrder);

$('adminLink').addEventListener('click', () => {
  if (adminUnlocked) openAdmin();
  else openGate();
});
$('loginForm').addEventListener('submit', handleLogin);
$('adminLogout').addEventListener('click', logoutAdmin);
$('adminClose').addEventListener('click', closeAdmin);

document.querySelectorAll('.tabs button').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

$('adminBrandFilter').addEventListener('change', renderAdminProducts);
$('addProduct').addEventListener('click', () => openEditor());

$('adminProducts').addEventListener('click', (event) => {
  const edit = event.target.closest('button[data-edit]');
  if (edit) return openEditor(edit.dataset.edit);
  const del = event.target.closest('button[data-del]');
  if (del) return removeProduct(del.dataset.del);
});

$('adminOrders').addEventListener('change', (event) => {
  const select = event.target.closest('select[data-order]');
  if (select) setOrderStatus(select.dataset.order, select.value);
});

$('settingsForm').addEventListener('submit', saveSettings);
$('passwordForm').addEventListener('submit', changePassword);
$('productForm').addEventListener('submit', saveProduct);

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => setHidden(btn.dataset.close, true));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeTopOverlay();
});

updateCartBadge();
renderCart();
updateOrderBadge();
ensurePassword();

/* =========================================================
   Temple — procedural three.js scene
   ========================================================= */

let templeCtl = null;

async function initTemple() {
  const canvas = $('scene');
  let THREE;
  try {
    THREE = await import('./vendor/three.module.js');
  } catch {
    canvas.style.display = 'none';
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070604);
  scene.fog = new THREE.Fog(0x070604, 22, 56);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 140);

  /* ---------- environment for the gold ---------- */

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0d0a07);
    const card = (color, w, h, x, y, z, ry) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
      );
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      envScene.add(mesh);
    };
    card(0xffe3b0, 16, 9, 0, 7, -12, 0);
    card(0x8a6430, 14, 8, 0, -6, 10, Math.PI);
    card(0x5a3f1c, 10, 8, -12, 2, 0, Math.PI / 2);
    card(0x3a2a14, 10, 8, 12, 2, 0, -Math.PI / 2);
    scene.environment = pmrem.fromScene(envScene, 0.02).texture;
    pmrem.dispose();
  } catch { /* env is optional */ }

  /* ---------- texture helpers ---------- */

  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'));
    const tex = new THREE.CanvasTexture(c);
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  function drawSpaced(ctx, text, cx, y, spacing) {
    const widths = [...text].map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
    let x = cx - total / 2;
    [...text].forEach((ch, i) => {
      ctx.fillText(ch, x, y);
      x += widths[i] + spacing;
    });
  }

  const marbleTex = canvasTexture(1024, 1024, (ctx) => {
    ctx.fillStyle = '#191410';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 44; i += 1) {
      ctx.beginPath();
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(
        x + (Math.random() - 0.5) * 300, y + Math.random() * 200,
        x + (Math.random() - 0.5) * 380, y + 380 + Math.random() * 260,
        x + (Math.random() - 0.5) * 320, y + 660 + Math.random() * 240,
      );
      ctx.strokeStyle = `rgba(212, 178, 118, ${0.025 + Math.random() * 0.075})`;
      ctx.lineWidth = 0.6 + Math.random() * 2.2;
      ctx.stroke();
    }
    for (let i = 0; i < 900; i += 1) {
      ctx.fillStyle = `rgba(240, 226, 198, ${Math.random() * 0.035})`;
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 1.4, 1.4);
    }
  });
  marbleTex.wrapS = THREE.RepeatWrapping;
  marbleTex.wrapT = THREE.RepeatWrapping;
  marbleTex.repeat.set(6, 7);

  function brandPanelTexture(brand) {
    return canvasTexture(512, 860, (ctx) => {
      const meta = BRANDS[brand];
      const g = ctx.createLinearGradient(0, 0, 0, 860);
      if (brand === 'fashion') {
        g.addColorStop(0, '#3c2d16');
        g.addColorStop(0.55, '#241b0f');
        g.addColorStop(1, '#0e0b06');
      } else if (brand === 'baby') {
        g.addColorStop(0, '#2f3b34');
        g.addColorStop(0.55, '#1d2621');
        g.addColorStop(1, '#0a0d0b');
      } else {
        g.addColorStop(0, '#3c2414');
        g.addColorStop(0.55, '#25160d');
        g.addColorStop(1, '#0d0805');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 860);

      const glow = ctx.createRadialGradient(256, 330, 20, 256, 330, 430);
      glow.addColorStop(0, 'rgba(231, 198, 109, 0.22)');
      glow.addColorStop(0.55, 'rgba(231, 198, 109, 0.06)');
      glow.addColorStop(1, 'rgba(231, 198, 109, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 512, 860);

      ctx.strokeStyle = 'rgba(231, 198, 109, 0.16)';
      ctx.lineWidth = 1.6;
      for (const r of [150, 205, 260]) {
        ctx.beginPath();
        ctx.arc(256, 470, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(231, 198, 109, 0.28)';
      ctx.beginPath();
      ctx.arc(256, 470, 118, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      // star
      ctx.fillStyle = 'rgba(231, 198, 109, 0.85)';
      ctx.beginPath();
      const starY = 208;
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI / 4) * i - Math.PI / 2;
        const r = i % 2 === 0 ? 13 : 5;
        const px = 256 + Math.cos(a) * r;
        const py = starY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '400 120px Georgia, serif';
      ctx.fillStyle = '#ecdcb6';
      drawSpaced(ctx, 'NJ', 256, 400, 16);

      ctx.font = '400 27px Georgia, serif';
      ctx.fillStyle = 'rgba(231, 198, 109, 0.92)';
      drawSpaced(ctx, meta.name.replace('NJ ', '').toUpperCase(), 256, 486, 12);

      ctx.fillStyle = 'rgba(243, 236, 223, 0.38)';
      ctx.fillRect(196, 540, 120, 1);

      ctx.font = '400 15px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(243, 236, 223, 0.55)';
      ctx.textAlign = 'center';
      ctx.fillText(meta.tag.split(' · ').join('   ·   '), 256, 590);

      ctx.strokeStyle = 'rgba(231, 198, 109, 0.22)';
      ctx.strokeRect(24, 24, 464, 812);
    });
  }

  function plaqueTexture(brand) {
    return canvasTexture(768, 192, (ctx) => {
      ctx.fillStyle = '#0e0b07';
      ctx.fillRect(0, 0, 768, 192);
      ctx.strokeStyle = 'rgba(214, 178, 106, 0.55)';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, 748, 172);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '400 54px Georgia, serif';
      ctx.fillStyle = '#e7c66d';
      drawSpaced(ctx, BRANDS[brand].name.toUpperCase(), 384, 100, 14);
    });
  }

  const emblemTex = canvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(231, 198, 109, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(231, 198, 109, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(256, 256, 208, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '400 168px Georgia, serif';
    ctx.fillStyle = '#eedcae';
    ctx.fillText('NJ', 256, 250);
    ctx.font = '400 26px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(231, 198, 109, 0.8)';
    ctx.fillText('C E N T E R', 256, 352);
  });

  /* ---------- materials ---------- */

  const gold = new THREE.MeshStandardMaterial({
    color: 0xc9a24c,
    metalness: 0.88,
    roughness: 0.32,
    emissive: 0x332408,
    emissiveIntensity: 0.5,
    envMapIntensity: 0.9,
  });
  const darkMarble = new THREE.MeshStandardMaterial({
    color: 0x2a231a,
    roughness: 0.55,
    metalness: 0.15,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x17120c, roughness: 0.85, metalness: 0.05 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    color: 0xcfc2ae,
    roughness: 0.34,
    metalness: 0.22,
    envMapIntensity: 0.55,
  });

  /* ---------- lights ---------- */

  scene.add(new THREE.HemisphereLight(0x453a28, 0x080604, 0.65));

  const sun = new THREE.DirectionalLight(0xffe7bd, 2.3);
  sun.position.set(9, 15, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -10;
  sun.shadow.camera.far = 50;
  scene.add(sun);

  const hallLight = new THREE.PointLight(0xffcf8a, 55, 34, 2);
  hallLight.position.set(0, 7.6, 5.5);
  scene.add(hallLight);

  /* ---------- floor ---------- */

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(54, 66), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // central medallion
  const medallion = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  medallion.rotation.x = -Math.PI / 2;
  medallion.position.set(0, 0.02, 3.2);
  scene.add(medallion);

  const medRing = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.045, 10, 64), gold);
  medRing.rotation.x = -Math.PI / 2;
  medRing.position.set(0, 0.03, 3.2);
  scene.add(medRing);

  // runner
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 20),
    new THREE.MeshStandardMaterial({ color: 0x1d1114, roughness: 0.95, metalness: 0.05 }),
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.012, -1);
  runner.receiveShadow = true;
  scene.add(runner);

  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 20), gold);
    strip.position.set(side * 2.05, 0.02, -1);
    scene.add(strip);
  }

  /* ---------- columns ---------- */

  const shaftGeo = new THREE.CylinderGeometry(0.5, 0.58, 6.3, 24);
  const baseGeo = new THREE.CylinderGeometry(0.95, 1.06, 0.5, 24);
  const bandGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.14, 24);
  const capGeo = new THREE.BoxGeometry(1.5, 0.32, 1.5);

  function addColumn(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(baseGeo, darkMarble);
    base.position.y = 0.25;
    const shaft = new THREE.Mesh(shaftGeo, darkMarble);
    shaft.position.y = 3.65;
    shaft.castShadow = true;
    const lowBand = new THREE.Mesh(bandGeo, gold);
    lowBand.position.y = 0.62;
    const highBand = new THREE.Mesh(bandGeo, gold);
    highBand.position.y = 6.68;
    const cap = new THREE.Mesh(capGeo, gold);
    cap.position.y = 7.05;
    g.add(base, shaft, lowBand, highBand, cap);
    g.position.set(x, 0, z);
    scene.add(g);
  }

  for (const x of [-7.6, 7.6]) {
    for (const z of [-9, -3, 3, 9]) addColumn(x, z);
  }

  for (const x of [-7.6, 7.6]) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 20.4), darkMarble);
    lintel.position.set(x, 7.45, 0);
    scene.add(lintel);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 20.4), gold);
    trim.position.set(x, 7.72, 0);
    scene.add(trim);
  }

  /* ---------- back wall & alcoves ---------- */

  const wall = new THREE.Mesh(new THREE.BoxGeometry(25, 10, 0.9), wallMat);
  wall.position.set(0, 5, -11.6);
  wall.receiveShadow = true;
  scene.add(wall);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(25, 0.2, 1.2), gold);
  cornice.position.set(0, 9.65, -11.5);
  scene.add(cornice);
  const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(25, 0.1, 1.2), gold);
  cornice2.position.set(0, 0.34, -11.5);
  scene.add(cornice2);

  function archShape(w, straightH) {
    const s = new THREE.Shape();
    const r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, straightH);
    s.absarc(0, straightH, r, 0, Math.PI, false);
    s.lineTo(-r, 0);
    return s;
  }

  const frameShape = archShape(3.9, 3.3);
  const frameHole = archShape(3.16, 3.3);
  frameShape.holes.push(frameHole);

  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 28,
  });
  frameGeo.translate(0, 0, 0);

  const alcoves = {};
  const hitTargets = [];

  BRAND_ORDER.forEach((brand, index) => {
    const x = BRAND_X[index];
    const group = new THREE.Group();

    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 1.15, 1.7),
      new THREE.MeshStandardMaterial({ color: 0x231c13, roughness: 0.5, metalness: 0.2 }),
    );
    plinth.position.set(0, 0.575, 1.15);
    plinth.castShadow = true;
    plinth.receiveShadow = true;

    const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.06, 1.78), gold);
    plinthTrim.position.set(0, 1.16, 1.15);

    const panelMat = new THREE.MeshStandardMaterial({
      map: brandPanelTexture(brand),
      emissive: 0xffffff,
      emissiveMap: null,
      emissiveIntensity: 0.34,
      roughness: 0.8,
      metalness: 0.1,
    });
    // reuse the same texture as the emissive map
    panelMat.emissiveMap = panelMat.map;

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.02, 4.9), panelMat);
    panel.position.set(0, 1.15 + 2.62, 0.36);

    const frame = new THREE.Mesh(frameGeo, gold);
    frame.position.set(0, 1.15, 0.5);
    frame.castShadow = true;

    const plaqueMat = new THREE.MeshStandardMaterial({
      map: plaqueTexture(brand),
      roughness: 0.7,
      metalness: 0.2,
      emissive: 0x2a1f0a,
      emissiveIntensity: 0.4,
    });
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.675), plaqueMat);
    plaque.position.set(0, 0.6, 2.01);

    const glow = new THREE.PointLight(BRANDS[brand].accent, 16, 9.5, 2);
    glow.position.set(0, 3.4, 2.2);

    const hit = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 7.2, 2.6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
    );
    hit.position.set(0, 3.8, 1.3);
    hit.userData.brand = brand;

    group.add(plinth, plinthTrim, panel, frame, plaque, glow, hit);
    group.position.set(x, 0, -11.05);
    group.rotation.y = 0;

    scene.add(group);
    hitTargets.push(hit);
    alcoves[brand] = { group, panel, frame, glow, baseGlow: 16, baseEmissive: 0.34 };
  });

  /* ---------- floating emblem ---------- */

  const emblemGroup = new THREE.Group();
  const emblem = new THREE.Mesh(
    new THREE.PlaneGeometry(1.95, 1.95),
    new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  );
  const emblemRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.035, 8, 64), gold);
  emblemRing.position.z = -0.02;
  const emblemStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), gold);
  emblemStar.position.set(0, 1.3, 0);
  emblemGroup.add(emblem, emblemRing, emblemStar);
  emblemGroup.position.set(0, 7.15, -8.7);
  scene.add(emblemGroup);

  /* ---------- lanterns ---------- */

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffd9a0,
    emissive: 0xffb45e,
    emissiveIntensity: 1.6,
    roughness: 0.4,
  });

  function addLantern(x, z, y) {
    const g = new THREE.Group();
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 18), gold);
    cage.rotation.x = Math.PI / 2;
    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lanternMat);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 8), gold);
    top.position.y = 0.42;
    const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 8), gold);
    bottom.position.y = -0.4;
    bottom.rotation.z = Math.PI;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), gold);
    rod.position.y = 1.1;
    g.add(cage, bulb, top, bottom, rod);
    g.position.set(x, y, z);
    g.userData.phase = Math.random() * Math.PI * 2;
    scene.add(g);
    return g;
  }

  const lanterns = [];
  for (const x of [-3.6, 3.6]) {
    for (const z of [3.6, -4.6]) lanterns.push(addLantern(x, z, 6.3));
  }

  /* ---------- gold dust ---------- */

  const dustCount = 420;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSpeeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 21;
    dustPositions[i * 3 + 1] = 0.4 + Math.random() * 8.4;
    dustPositions[i * 3 + 2] = -10.5 + Math.random() * 21;
    dustSpeeds[i] = 0.04 + Math.random() * 0.12;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xe7c66d,
      size: 0.045,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  scene.add(dust);

  /* ---------- camera rig ---------- */

  const introFrom = new THREE.Vector3(0, 1.9, 30);
  const introTo = new THREE.Vector3(0, 4.35, 15.6);
  const camPos = introFrom.clone();
  const camLook = new THREE.Vector3(0, 3.2, -10);
  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();

  let introT = 0;
  let mode = 'waiting';
  let focusBrand = null;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  window.addEventListener('pointermove', (event) => {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  });

  /* ---------- raycasting ---------- */

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;

  function setHover(brand) {
    if (hovered === brand) return;
    if (hovered && alcoves[hovered]) {
      const a = alcoves[hovered];
      a.glow.intensity = a.baseGlow;
      a.panel.material.emissiveIntensity = a.baseEmissive;
      a.frame.scale.set(1, 1, 1);
    }
    hovered = brand;
    if (hovered && alcoves[hovered]) {
      const a = alcoves[hovered];
      a.glow.intensity = a.baseGlow * 2.1;
      a.panel.material.emissiveIntensity = a.baseEmissive + 0.3;
      a.frame.scale.set(1.015, 1.015, 1);
    }
    canvas.style.cursor = hovered && !overlayOpen() && entered ? 'pointer' : '';
  }

  canvas.addEventListener('pointermove', (event) => {
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0];
    setHover(hit ? hit.object.userData.brand : null);
  });

  canvas.addEventListener('pointerleave', () => setHover(null));

  canvas.addEventListener('click', () => {
    if (!entered || overlayOpen()) return;
    if (hovered) openBrand(hovered);
  });

  /* ---------- resize ---------- */

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  });

  /* ---------- loop ---------- */

  const clock = new THREE.Clock();
  let elapsed = 0;

  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    smoothX += (pointerX - smoothX) * Math.min(1, dt * 2.4);
    smoothY += (pointerY - smoothY) * Math.min(1, dt * 2.4);

    if (mode === 'intro') {
      introT += dt;
      const t = Math.min(introT / 3.4, 1);
      const ease = 1 - (1 - t) ** 3;
      targetPos.lerpVectors(introFrom, introTo, ease);
      targetLook.set(0, 3.3, -10);
      if (t >= 1) mode = 'idle';
    } else if (mode === 'focus' && focusBrand) {
      const x = BRAND_X[BRAND_ORDER.indexOf(focusBrand)];
      targetPos.set(x * 0.42, 3.5, 3.6);
      targetLook.set(x * 0.92, 3.6, -11);
    } else if (mode === 'idle') {
      targetPos.set(
        smoothX * 1.15 + Math.sin(elapsed * 0.11) * 0.8,
        4.35 + Math.sin(elapsed * 0.07) * 0.12 + smoothY * 0.28,
        15.6,
      );
      targetLook.set(smoothX * 0.75, 3.2 - smoothY * 0.3, -10);
    } else {
      targetPos.copy(introFrom);
      targetLook.set(0, 3.2, -10);
    }

    const damping = mode === 'focus' ? 2.4 : 1.9;
    const k = 1 - Math.exp(-dt * damping);
    camPos.lerp(targetPos, k);
    camLook.lerp(targetLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    emblemGroup.position.y = 7.15 + Math.sin(elapsed * 0.6) * 0.08;
    emblemGroup.lookAt(camera.position);
    emblemStar.rotation.z = elapsed * 0.9;
    emblemStar.rotation.y = elapsed * 0.55;

    for (const lantern of lanterns) {
      lantern.rotation.y = Math.sin(elapsed * 0.4 + lantern.userData.phase) * 0.25;
    }

    const positions = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i += 1) {
      positions[i * 3 + 1] += dustSpeeds[i] * dt;
      if (positions[i * 3 + 1] > 8.9) positions[i * 3 + 1] = 0.35;
    }
    dustGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();

  templeCtl = {
    enter() {
      if (mode === 'waiting') {
        mode = 'intro';
        introT = 0;
      }
    },
    focus(brand) {
      focusBrand = brand || null;
      if (brand) mode = 'focus';
      else if (entered) mode = 'idle';
    },
  };

  if (entered) templeCtl.enter();
  if (currentBrand) templeCtl.focus(currentBrand);
}

initTemple();

/* Small debugging hook for smoke tests. */
window.NJC = {
  get products() { return products; },
  get orders() { return orders; },
  get cart() { return cart; },
  get settings() { return settings; },
  openBrand,
  closeBrand,
  addToCart,
  openCart,
  openAdmin,
  hashText,
  enterTemple,
};

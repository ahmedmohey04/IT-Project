/*
  Dolce Sweet Shop frontend (plain HTML/CSS/JS, no build step).

  Flow:  Log in / Sign up  ->  browse the menu  ->  cart  ->  delivery  ->  payment  ->  receipt

  - With the Django backend running (config.js apiBaseUrl: '/api') the menu, accounts
    and orders all come from the server.
  - Without a backend the site runs in DEMO MODE: the menu below is used, accounts are
    kept in this browser's localStorage and payments are simulated.
*/
const defaultConfig = { locale: 'en-EG', currency: 'EGP', apiBaseUrl: '', deliveryFee: 40, freeDeliveryFrom: 1000 };
const config = { ...defaultConfig, ...(window.SHOP_CONFIG || {}) };
const U = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

const sampleSweets = [
  { id: 'classic-tiramisu', name: 'Classic Tiramisu', category: 'Tiramisu', price: 165, size: '1 generous slice', tag: 'Best seller', flavor: 'Espresso & mascarpone', emoji: '☕', image: U('1571877227200-a0d98ea607e9'), alt: 'A slice of tiramisu dusted with cocoa', description: 'Ladyfingers soaked in strong espresso, layered with silky mascarpone cream and finished with a thick dusting of cocoa. The Italian classic, made fresh every morning.' },
  { id: 'lotus-tiramisu-cup', name: 'Lotus Tiramisu Cup', category: 'Tiramisu', price: 120, size: '1 cup (250 ml)', tag: 'New', flavor: 'Biscoff & cream', emoji: '🥄', image: U('1586040140378-b5634cb4c8fc'), alt: 'Layered tiramisu dessert in a glass cup topped with biscuit crumbs', description: 'Our tiramisu with a twist: caramelised Lotus biscuits, coffee cream and a crunchy biscuit crumble, served in a cup you can take anywhere.' },
  { id: 'blueberry-cheesecake', name: 'Blueberry Cheesecake', category: 'Cheesecake', price: 140, size: '1 slice', tag: 'Fan favourite', flavor: 'Vanilla & blueberry', emoji: '🫐', image: U('1533134242443-d4fd215305ad'), alt: 'Slice of cheesecake with blueberry topping', description: 'Baked New York style cheesecake on a buttery biscuit base, topped with a glossy homemade blueberry compote.' },
  { id: 'chocolate-fudge-cake', name: 'Chocolate Fudge Cake', category: 'Cakes', price: 950, size: 'Whole cake · 10 slices', tag: 'For sharing', flavor: 'Dark chocolate', emoji: '🎂', image: U('1578985545062-69928b1d9587'), alt: 'Chocolate cake with chocolate drip and piped frosting', description: 'Three layers of moist chocolate sponge, rich fudge frosting and a chocolate ganache drip. Perfect for birthdays and big cravings.' },
  { id: 'black-forest-cake', name: 'Black Forest Cake', category: 'Cakes', price: 850, size: 'Whole cake · 8 slices', tag: 'Classic', flavor: 'Chocolate & cherry', emoji: '🍒', image: U('1606890737304-57a1ca8a5b62'), alt: 'Layered chocolate cake topped with cherries', description: 'Chocolate sponge, whipped cream and sour cherries stacked high and crowned with fresh cherries and chocolate shavings.' },
  { id: 'raspberry-cream-cake', name: 'Raspberry Cream Cake', category: 'Cakes', price: 150, size: '1 slice', tag: 'Fresh fruit', flavor: 'Vanilla & raspberry', emoji: '🍓', image: U('1565958011703-44f9829ba187'), alt: 'Slice of layered cream cake with fresh raspberries', description: 'Light vanilla sponge layered with fresh cream and juicy raspberries. Light, fruity and not too sweet.' },
  { id: 'french-macarons', name: 'French Macarons', category: 'Pastries', price: 280, size: 'Box of 6', tag: 'Gift idea', flavor: 'Mixed flavours', emoji: '🌈', image: U('1569864358642-9d1684040f43'), alt: 'Colourful French macarons', description: 'Crisp-shelled, chewy almond macarons in pistachio, raspberry, salted caramel, vanilla, chocolate and lemon.' },
  { id: 'red-velvet-cupcake', name: 'Red Velvet Cupcake', category: 'Cakes', price: 85, size: '1 cupcake', tag: 'Sweet treat', flavor: 'Cocoa & cream cheese', emoji: '🧁', image: U('1614707267537-b85aaf00c4b7'), alt: 'Red velvet cupcake with cream cheese frosting', description: 'Soft red velvet sponge with a swirl of tangy cream cheese frosting and red velvet crumbs on top.' },
  { id: 'fudge-brownies', name: 'Fudge Brownies', category: 'Chocolate', price: 220, size: 'Box of 4', tag: 'Gooey', flavor: 'Belgian chocolate', emoji: '🍫', image: U('1606313564200-e75d5e30476c'), alt: 'Stack of chocolate fudge brownies', description: 'Dense, fudgy brownies with a crackly top, made with Belgian dark chocolate.' },
  { id: 'chocolate-chip-cookies', name: 'Chocolate Chip Cookies', category: 'Cookies', price: 180, size: 'Box of 6', tag: 'Baked today', flavor: 'Brown butter & chocolate', emoji: '🍪', image: U('1558961363-fa8fdf82db35'), alt: 'Basket of chocolate chip cookies', description: 'Crispy edges, soft and chewy middles and big pools of melted chocolate. Best enjoyed warm.' },
  { id: 'butter-croissant', name: 'Butter Croissant', category: 'Pastries', price: 65, size: '1 piece', tag: 'Morning fresh', flavor: 'French butter', emoji: '🥐', image: U('1555507036-ab1f4038808a'), alt: 'Golden butter croissants dusted with sugar', description: 'Flaky, golden and buttery, with dozens of delicate layers. Baked every morning.' },
  { id: 'pistachio-baklava', name: 'Pistachio Baklava', category: 'Oriental', price: 450, size: '½ kg tray', tag: 'Oriental', flavor: 'Pistachio & syrup', emoji: '🥮', image: U('1598110750624-207050c4f28c'), alt: 'Tray of pistachio baklava', description: 'Paper-thin filo layers, crushed pistachios and light honey syrup. A taste of the Levant.' },
  { id: 'glazed-donuts', name: 'Sprinkle Donuts', category: 'Pastries', price: 150, size: 'Box of 3', tag: 'Kids love it', flavor: 'Chocolate & sprinkles', emoji: '🍩', image: U('1551024601-bec78aea704b'), alt: 'Stack of donuts with chocolate glaze and sprinkles', description: 'Fluffy yeast donuts dipped in chocolate glaze and covered with rainbow sprinkles.' },
  { id: 'strawberry-panna-cotta', name: 'Strawberry Panna Cotta', category: 'Cheesecake', price: 95, size: '1 jar', tag: 'Light', flavor: 'Vanilla & strawberry', emoji: '🍮', image: U('1488477181946-6428a0291777'), alt: 'Panna cotta jars topped with fresh strawberries', description: 'Creamy vanilla panna cotta topped with fresh strawberries, served in a little glass jar.' },
  { id: 'chocolate-pralines', name: 'Chocolate Pralines', category: 'Chocolate', price: 520, size: 'Box of 12', tag: 'Gift box', flavor: 'Assorted', emoji: '🎁', image: U('1481391319762-47dff72954d9'), alt: 'Gift box of assorted chocolate pralines', description: 'Twelve hand-finished pralines: hazelnut, caramel, coffee, raspberry and more, in a gift-ready box.' },
  { id: 'funfetti-birthday-cake', name: 'Funfetti Birthday Cake', category: 'Cakes', price: 1100, size: 'Whole cake · 12 slices', tag: 'Party size', flavor: 'Vanilla & sprinkles', emoji: '🎉', image: U('1464349095431-e9a21285b5f3'), alt: 'Rainbow layered birthday cake covered with sprinkles', description: 'Rainbow vanilla layers, fluffy buttercream and lots of sprinkles. Add a name on top in the order notes.' }
];

const MAX_QTY = 20;
const KEYS = { session: 'dolce-session', users: 'dolce-users', cart: 'dolce-cart', favs: 'dolce-favourites', orders: 'dolce-orders' };

let sweets = [...sampleSweets];
let backendConnected = false;
let session = null; // { mode: 'api' | 'demo', token?, user: { name, email } }
let activeCategory = 'all';

const $ = selector => document.querySelector(selector);
const money = new Intl.NumberFormat(config.locale, { style: 'currency', currency: config.currency, maximumFractionDigits: 0 });

// ------------------------------------------------------------------ helpers --
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

function safeImageURL(value) {
  const image = String(value ?? '');
  if (/^https?:\/\//i.test(image) || (image.startsWith('/') && !image.startsWith('//'))) return escapeHTML(image);
  return '';
}

function photoHTML(sweet, extra = '') {
  const src = safeImageURL(sweet.image);
  const fallback = `<span class="photo-fallback" aria-hidden="true">${escapeHTML(sweet.emoji || '🍰')}</span>`;
  if (!src) return fallback;
  return `${fallback}<img src="${src}" alt="${escapeHTML(sweet.alt)}" ${extra} data-fallback>`;
}

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // The site still works for this visit without local storage.
  }
}

function getApiBase() {
  return String(config.apiBaseUrl || '').trim().replace(/\/+$/, '');
}

async function apiFetch(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && session?.token) headers.Authorization = `Token ${session.token}`;
  const response = await fetch(`${getApiBase()}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json().catch(() => null);
  return { ok: response.ok, status: response.status, data };
}

function errorMessageFrom(body, fallback) {
  const messages = [];
  const walk = value => {
    if (typeof value === 'string') messages.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === 'object') Object.values(value).forEach(walk);
  };
  walk(body);
  return messages.length ? [...new Set(messages)].join(' ') : fallback;
}

function showError(element, message) {
  element.textContent = message || '';
  element.hidden = !message;
}

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function normalizeSweet(item) {
  if (!item || item.id === undefined || !item.name || !Number.isFinite(Number(item.price))) return null;
  return {
    id: String(item.id), name: String(item.name), category: String(item.category ?? 'Sweets'),
    price: Number(item.price), size: String(item.size ?? ''), tag: String(item.tag ?? 'Fresh today'),
    flavor: String(item.flavor ?? ''), emoji: String(item.emoji || '🍰'), image: String(item.image ?? ''),
    alt: String(item.alt ?? item.name), description: String(item.description ?? '')
  };
}

// --------------------------------------------------------------- elements --
const authScreen = $('#auth-screen');
const site = $('#site');
const loginForm = $('#login-form');
const registerForm = $('#register-form');
const authMode = $('#auth-mode');
const userName = $('#user-name');
const userAvatar = $('#user-avatar');
const sweetGrid = $('#sweet-grid');
const categoryChips = $('#category-chips');
const searchInput = $('#search-input');
const priceFilter = $('#price-filter');
const sortFilter = $('#sort-filter');
const resultsCount = $('#results-count');
const emptyState = $('#empty-state');
const menuNote = $('#menu-note');
const favoritesToggle = $('#favorites-toggle');
const savedCount = $('#saved-count');
const sweetDialog = $('#sweet-dialog');
const dialogContent = $('#dialog-content');
const cartDialog = $('#cart-dialog');
const cartToggle = $('#cart-toggle');
const cartCount = $('#cart-count');
const cartItemsList = $('#cart-items');
const cartEmpty = $('#cart-empty');
const cartSummary = $('#cart-summary');
const toDelivery = $('#to-delivery');
const deliveryForm = $('#delivery-form');
const deliveryError = $('#delivery-error');
const paymentForm = $('#payment-form');
const paymentError = $('#payment-error');
const paymentSummary = $('#payment-summary');
const payButton = $('#pay-button');
const menuToggle = $('.menu-toggle');
const mainNav = $('#main-nav');

// ------------------------------------------------------------ cart & favs --
const cart = new Map(Object.entries(readJSON(KEYS.cart, {})).filter(([, q]) => Number.isInteger(q) && q > 0));
const favourites = new Set((readJSON(KEYS.favs, []) || []).map(String));

function saveCart() { writeJSON(KEYS.cart, Object.fromEntries(cart)); }
function saveFavourites() { writeJSON(KEYS.favs, [...favourites]); }
function findSweet(id) { return sweets.find(s => s.id === id); }

function cartLines() {
  return [...cart.entries()].map(([id, qty]) => ({ sweet: findSweet(id), qty })).filter(line => line.sweet);
}

function cartTotals() {
  const lines = cartLines();
  const subtotal = lines.reduce((sum, l) => sum + l.sweet.price * l.qty, 0);
  const delivery = subtotal === 0 || subtotal >= config.freeDeliveryFrom ? 0 : config.deliveryFee;
  return { lines, subtotal, delivery, total: subtotal + delivery, count: lines.reduce((n, l) => n + l.qty, 0) };
}

function setQty(id, qty) {
  qty = Math.max(0, Math.min(MAX_QTY, qty));
  if (qty === 0) cart.delete(id);
  else cart.set(id, qty);
  saveCart();
  refreshCartViews();
}

function changeQty(id, delta) { setQty(id, (cart.get(id) || 0) + delta); }

function updateCartCount() {
  const { count } = cartTotals();
  cartCount.textContent = count;
  cartToggle.setAttribute('aria-label', `Open cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  cartCount.classList.remove('bump');
  void cartCount.offsetWidth; // restart the animation
  cartCount.classList.add('bump');
}

function stepperHTML(sweet, size = '') {
  const qty = cart.get(sweet.id) || 0;
  const id = escapeHTML(sweet.id);
  if (!qty) {
    return `<button class="cart-add ${size}" type="button" data-qty-plus="${id}" aria-label="Add ${escapeHTML(sweet.name)} to cart">Add to cart <span aria-hidden="true">+</span></button>`;
  }
  return `<div class="stepper ${size}" role="group" aria-label="Quantity of ${escapeHTML(sweet.name)}">
      <button type="button" data-qty-minus="${id}" aria-label="One less">−</button>
      <span aria-live="polite">${qty}</span>
      <button type="button" data-qty-plus="${id}" aria-label="One more" ${qty >= MAX_QTY ? 'disabled' : ''}>+</button>
    </div>`;
}

function summaryHTML({ subtotal, delivery, total }) {
  const freeHint = subtotal > 0 && delivery > 0
    ? `<p class="free-hint">Add ${money.format(config.freeDeliveryFrom - subtotal)} more for free delivery 🚚</p>` : '';
  return `
    <div class="summary-row"><span>Subtotal</span><span>${money.format(subtotal)}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${delivery ? money.format(delivery) : 'Free'}</span></div>
    <div class="summary-row summary-total"><span>Total</span><strong>${money.format(total)}</strong></div>
    ${freeHint}`;
}

// --------------------------------------------------------------- the menu --
function renderCategoryChips() {
  const categories = [...new Set(sweets.map(s => s.category))];
  if (!categories.includes(activeCategory)) activeCategory = 'all';
  categoryChips.innerHTML = ['all', ...categories].map(cat => {
    const active = cat === activeCategory;
    const count = cat === 'all' ? sweets.length : sweets.filter(s => s.category === cat).length;
    return `<button class="chip ${active ? 'is-active' : ''}" type="button" data-category="${escapeHTML(cat)}" aria-pressed="${active}">${cat === 'all' ? 'All' : escapeHTML(cat)} <small>${count}</small></button>`;
  }).join('');
}

function getVisibleSweets() {
  const query = searchInput.value.trim().toLowerCase();
  const maxPrice = priceFilter.value === 'all' ? Infinity : Number(priceFilter.value);
  const favouritesOnly = favoritesToggle.getAttribute('aria-pressed') === 'true';
  const visible = sweets.filter(s => {
    const searchable = `${s.name} ${s.category} ${s.flavor} ${s.tag} ${s.description}`.toLowerCase();
    return (!query || searchable.includes(query)) &&
      (activeCategory === 'all' || s.category === activeCategory) &&
      s.price <= maxPrice &&
      (!favouritesOnly || favourites.has(s.id));
  });
  const sort = sortFilter.value;
  if (sort === 'price-low') visible.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') visible.sort((a, b) => b.price - a.price);
  if (sort === 'name') visible.sort((a, b) => a.name.localeCompare(b.name));
  return visible;
}

function sweetCard(sweet) {
  const saved = favourites.has(sweet.id);
  const id = escapeHTML(sweet.id);
  return `
    <article class="sweet-card">
      <div class="sweet-photo">
        ${photoHTML(sweet, 'loading="lazy" decoding="async"')}
        <span class="sweet-tag">${escapeHTML(sweet.tag)}</span>
        <button class="favorite-button" type="button" data-favorite="${id}" aria-label="${saved ? 'Remove' : 'Save'} ${escapeHTML(sweet.name)}" aria-pressed="${saved}">${saved ? '♥' : '♡'}</button>
      </div>
      <div class="sweet-info">
        <div class="sweet-meta"><span>${escapeHTML(sweet.category)}</span>${sweet.size ? `<span>${escapeHTML(sweet.size)}</span>` : ''}</div>
        <h3><button type="button" class="title-button" data-details="${id}">${escapeHTML(sweet.name)}</button></h3>
        ${sweet.flavor ? `<p class="sweet-flavor">${escapeHTML(sweet.flavor)}</p>` : ''}
        <div class="sweet-bottom">
          <span class="sweet-price">${money.format(sweet.price)}</span>
          <div class="sweet-actions" data-stepper-for="${id}">${stepperHTML(sweet)}</div>
        </div>
      </div>
    </article>`;
}

function renderSweets() {
  const visible = getVisibleSweets();
  sweetGrid.innerHTML = visible.map(sweetCard).join('');
  const shown = visible.length;
  resultsCount.innerHTML = `<strong>${shown}</strong> ${shown === 1 ? 'sweet' : 'sweets'} to choose from`;
  emptyState.hidden = shown > 0;
  sweetGrid.hidden = shown === 0;
  savedCount.textContent = favourites.size;
  updateCartCount();
}

function refreshSteppers() {
  document.querySelectorAll('[data-stepper-for]').forEach(holder => {
    const sweet = findSweet(holder.dataset.stepperFor);
    if (sweet) holder.innerHTML = stepperHTML(sweet, holder.dataset.stepperSize || '');
  });
}

function refreshCartViews() {
  refreshSteppers();
  updateCartCount();
  if (cartDialog.open) renderCart();
}

function toggleFavourite(id) {
  if (favourites.has(id)) favourites.delete(id);
  else favourites.add(id);
  saveFavourites();
  renderSweets();
}

function showDetails(id) {
  const sweet = findSweet(id);
  if (!sweet) return;
  dialogContent.innerHTML = `
    <div class="dialog-photo">${photoHTML(sweet)}</div>
    <div class="dialog-details">
      <p class="eyebrow"><span class="eyebrow-dot"></span> ${escapeHTML(sweet.tag)}</p>
      <h2 id="dialog-title">${escapeHTML(sweet.name)}</h2>
      <p class="dialog-price">${money.format(sweet.price)} <small>${escapeHTML(sweet.size)}</small></p>
      <div class="dialog-specs">
        <span>Category<strong>${escapeHTML(sweet.category)}</strong></span>
        <span>Flavour<strong>${escapeHTML(sweet.flavor || '—')}</strong></span>
        <span>Size<strong>${escapeHTML(sweet.size || '—')}</strong></span>
      </div>
      <p class="dialog-copy">${escapeHTML(sweet.description)}</p>
      <div class="dialog-actions">
        <div data-stepper-for="${escapeHTML(sweet.id)}" data-stepper-size="large">${stepperHTML(sweet, 'large')}</div>
        <button class="text-button" type="button" data-open-cart>View cart →</button>
      </div>
    </div>`;
  sweetDialog.showModal();
  document.body.classList.add('dialog-open');
}

// ------------------------------------------------------------- checkout --
const stepOrder = ['cart', 'delivery', 'payment'];

function goStep(name) {
  cartDialog.querySelectorAll('[data-step]').forEach(step => { step.hidden = step.dataset.step !== name; });
  const index = stepOrder.indexOf(name);
  $('#checkout-steps').hidden = name === 'success';
  cartDialog.querySelectorAll('[data-step-dot]').forEach(dot => {
    const dotIndex = stepOrder.indexOf(dot.dataset.stepDot);
    dot.classList.toggle('is-active', dotIndex === index);
    dot.classList.toggle('is-done', dotIndex < index);
  });
  if (name === 'payment') {
    paymentSummary.innerHTML = summaryHTML(cartTotals());
    updatePayButton();
  }
  cartDialog.scrollTop = 0;
  const focusTarget = cartDialog.querySelector(`[data-step="${name}"] input:not([type="radio"]), [data-step="${name}"] button`);
  if (focusTarget && name !== 'cart') focusTarget.focus({ preventScroll: true });
}

function renderCart() {
  const totals = cartTotals();
  cartItemsList.innerHTML = totals.lines.map(({ sweet, qty }) => `
    <li class="cart-item">
      <div class="cart-thumb">${photoHTML(sweet)}</div>
      <div><strong>${escapeHTML(sweet.name)}</strong><small>${money.format(sweet.price)} · ${escapeHTML(sweet.size)}</small>
        <button class="cart-remove" type="button" data-cart-remove="${escapeHTML(sweet.id)}">Remove</button></div>
      <div class="cart-item-end">
        <div data-stepper-for="${escapeHTML(sweet.id)}" data-stepper-size="small">${stepperHTML(sweet, 'small')}</div>
        <span class="line-total">${money.format(sweet.price * qty)}</span>
      </div>
    </li>`).join('');
  const hasItems = totals.lines.length > 0;
  cartEmpty.hidden = hasItems;
  cartSummary.hidden = !hasItems;
  toDelivery.hidden = !hasItems;
  cartSummary.innerHTML = summaryHTML(totals);
  paymentSummary.innerHTML = summaryHTML(totals);
  updatePayButton();
  const current = cartDialog.querySelector('[data-step]:not([hidden])')?.dataset.step;
  if (!hasItems && (current === 'delivery' || current === 'payment')) goStep('cart');
}

function openCart() {
  if (sweetDialog.open) sweetDialog.close();
  showError(deliveryError, '');
  showError(paymentError, '');
  renderCart();
  goStep('cart');
  if (!deliveryForm.customer_name.value && session?.user?.name) deliveryForm.customer_name.value = session.user.name;
  if (!cartDialog.open) cartDialog.showModal();
  document.body.classList.add('dialog-open');
}

function deliveryData() {
  const form = new FormData(deliveryForm);
  return {
    customer_name: String(form.get('customer_name') || '').trim(),
    phone: String(form.get('phone') || '').trim(),
    address: String(form.get('address') || '').trim(),
    notes: String(form.get('notes') || '').trim()
  };
}

function submitDelivery(event) {
  event.preventDefault();
  const data = deliveryData();
  if (data.customer_name.length < 2) return showError(deliveryError, 'Please enter your name.');
  if (!/^\+?[0-9][0-9\s-]{7,19}$/.test(data.phone)) return showError(deliveryError, 'Please enter a valid phone number.');
  if (data.address.length < 5) return showError(deliveryError, 'Please enter your delivery address.');
  showError(deliveryError, '');
  if (!paymentForm.wallet_phone.value) paymentForm.wallet_phone.value = data.phone;
  goStep('payment');
}

// ---- payment helpers ----
const digitsOnly = value => String(value || '').replace(/\D/g, '');

function luhnOk(number) {
  let sum = 0;
  const parity = number.length % 2;
  for (let i = 0; i < number.length; i++) {
    let d = Number(number[i]);
    if (i % 2 === parity) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
  }
  return sum % 10 === 0;
}

function cardBrand(number) {
  if (/^4/.test(number)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(number)) return 'Mastercard';
  if (/^5078/.test(number)) return 'Meeza';
  if (/^3[47]/.test(number)) return 'Amex';
  return 'Card';
}

function selectedMethod() {
  return paymentForm.querySelector('input[name="method"]:checked')?.value || 'card';
}

function updatePayButton() {
  const { total } = cartTotals();
  const method = selectedMethod();
  payButton.innerHTML = method === 'cash'
    ? `Place order · ${money.format(total)} <span aria-hidden="true">→</span>`
    : `Pay ${money.format(total)} <span aria-hidden="true">🔒</span>`;
}

function updatePaymentPanels() {
  const method = selectedMethod();
  paymentForm.querySelectorAll('[data-pay-panel]').forEach(panel => { panel.hidden = panel.dataset.payPanel !== method; });
  paymentForm.querySelectorAll('.pay-method').forEach(label => label.classList.toggle('is-selected', label.querySelector('input').checked));
  showError(paymentError, '');
  updatePayButton();
}

function updateCardPreview() {
  const number = digitsOnly(paymentForm.card_number.value);
  const groups = (number.padEnd(16, '•').match(/.{1,4}/g) || []).slice(0, 5).join(' ');
  $('#card-number-preview').textContent = groups;
  $('#card-brand').textContent = number ? cardBrand(number).toUpperCase() : 'CARD';
  $('#card-name-preview').textContent = paymentForm.card_name.value.trim().toUpperCase() || 'YOUR NAME';
  $('#card-expiry-preview').textContent = paymentForm.expiry.value || 'MM/YY';
  $('#card-preview').dataset.brand = number ? cardBrand(number).toLowerCase() : '';
}

function validatePayment() {
  const method = selectedMethod();
  if (method === 'card') {
    const name = paymentForm.card_name.value.trim();
    const number = digitsOnly(paymentForm.card_number.value);
    const expiry = paymentForm.expiry.value.trim();
    const cvv = digitsOnly(paymentForm.cvv.value);
    if (!number) return { error: 'Please enter a card number (any numbers work).' };
    const last4 = number.slice(-4).padStart(4, '•');
    return {
      payment: { method, card_name: name || 'Customer', card_number: number, expiry: expiry || '12/30', cvv: cvv || '123' },
      reference: `${cardBrand(number)} •••• ${last4}`
    };
  }
  if (method === 'wallet') {
    const phone = digitsOnly(paymentForm.wallet_phone.value);
    if (!phone) return { error: 'Please enter a wallet number (any numbers work).' };
    return { payment: { method, wallet_phone: phone }, reference: `Wallet •••• ${phone.slice(-4).padStart(4, '•')}` };
  }
  return { payment: { method: 'cash' }, reference: 'Cash on delivery' };
}

async function placeOrderDemo(delivery, totals, reference, method) {
  await wait(1400); // pretend we're talking to the bank
  const orders = readJSON(KEYS.orders, []) || [];
  const number = `SW-${String(orders.length + 1).padStart(5, '0')}`;
  const order = {
    order_number: number, subtotal: totals.subtotal, delivery_fee: totals.delivery, total: totals.total,
    payment_method: method, payment_status: method === 'cash' ? 'pending' : 'paid', payment_reference: reference,
    user: session?.user?.email, ...delivery, created_at: new Date().toISOString(),
    items: totals.lines.map(l => ({ id: l.sweet.id, name: l.sweet.name, quantity: l.qty, unit_price: l.sweet.price }))
  };
  orders.push(order);
  writeJSON(KEYS.orders, orders);
  return order;
}

async function submitPayment(event) {
  event.preventDefault();
  showError(paymentError, '');
  const totals = cartTotals();
  if (!totals.lines.length) return showError(paymentError, 'Your cart is empty.');
  const delivery = deliveryData();
  const { error, payment, reference } = validatePayment();
  if (error) return showError(paymentError, error);

  payButton.disabled = true;
  paymentForm.classList.add('is-processing');
  payButton.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${payment.method === 'cash' ? 'Placing order…' : 'Processing payment…'}`;
  try {
    let result;
    if (session?.mode === 'api') {
      const { ok, status, data } = await apiFetch('/orders', {
        method: 'POST',
        body: { ...delivery, items: totals.lines.map(l => ({ id: l.sweet.id, quantity: l.qty })), payment }
      });
      if (status === 401) { logout('Your session has expired. Please log in again.'); return; }
      if (!ok) {
        showError(paymentError, status === 429 ? 'Too many orders. Please try again later.' : errorMessageFrom(data, 'Payment failed. Please try again.'));
        return;
      }
      result = data;
    } else {
      result = await placeOrderDemo(delivery, totals, reference, payment.method);
    }
    showSuccess(result, totals, delivery);
  } catch (err) {
    console.warn('Order failed:', err);
    showError(paymentError, 'Could not reach the server. Check your connection and try again.');
  } finally {
    payButton.disabled = false;
    paymentForm.classList.remove('is-processing');
    updatePayButton();
  }
}

function showSuccess(result, totals, delivery) {
  const paid = result.payment_status === 'paid';
  $('#success-text').textContent = paid
    ? `Payment received. Your order ${result.order_number} is being prepared and will be delivered to ${delivery.address}.`
    : `Your order ${result.order_number} is confirmed. Please pay ${money.format(result.total)} in cash when it arrives at ${delivery.address}.`;
  $('#receipt').innerHTML = `
    <div class="receipt-head"><span>Order</span><strong>${escapeHTML(result.order_number)}</strong></div>
    <ul>${totals.lines.map(l => `<li><span>${l.qty} × ${escapeHTML(l.sweet.name)}</span><span>${money.format(l.sweet.price * l.qty)}</span></li>`).join('')}</ul>
    <div class="summary-row"><span>Subtotal</span><span>${money.format(result.subtotal)}</span></div>
    <div class="summary-row"><span>Delivery</span><span>${result.delivery_fee ? money.format(result.delivery_fee) : 'Free'}</span></div>
    <div class="summary-row summary-total"><span>${paid ? 'Paid' : 'To pay on delivery'}</span><strong>${money.format(result.total)}</strong></div>
    <div class="receipt-pay"><span>${escapeHTML(result.payment_reference)}</span><span class="pay-status ${paid ? 'is-paid' : ''}">${paid ? 'PAID' : 'CASH'}</span></div>`;
  cart.clear();
  saveCart();
  paymentForm.reset();
  deliveryForm.notes.value = '';
  updatePaymentPanels();
  updateCardPreview();
  refreshSteppers();
  updateCartCount();
  goStep('success');
}

// ---------------------------------------------------------------- auth --
function setAuthTab(tab) {
  const login = tab === 'login';
  loginForm.hidden = !login;
  registerForm.hidden = login;
  $('#tab-login').classList.toggle('is-active', login);
  $('#tab-register').classList.toggle('is-active', !login);
  $('#tab-login').setAttribute('aria-selected', String(login));
  $('#tab-register').setAttribute('aria-selected', String(!login));
  $('#auth-title').innerHTML = login ? 'Welcome <em>back!</em>' : 'Join the <em>sweet side.</em>';
  $('#auth-intro').textContent = login ? 'Log in to order tiramisu, cakes and more.' : 'Create a free account to start ordering.';
  loginForm.querySelectorAll('.form-error').forEach(e => showError(e, ''));
  registerForm.querySelectorAll('.form-error').forEach(e => showError(e, ''));
  (login ? loginForm : registerForm).querySelector('input').focus();
}

async function hashPassword(email, password) {
  const text = `dolce:${email}:${password}`;
  if (window.crypto?.subtle && window.TextEncoder) {
    const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buffer)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; // simple fallback for very old browsers
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return `djb2-${h.toString(16)}`;
}

const isEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

async function handleAuth(event, kind) {
  event.preventDefault();
  const form = event.currentTarget;
  const errorBox = form.querySelector('.form-error');
  const submit = form.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(form));
  const email = String(data.email || '').trim().toLowerCase();
  const password = String(data.password || '');
  const name = String(data.name || '').trim();
  showError(errorBox, '');

  if (kind === 'register' && name.length < 2) return showError(errorBox, 'Please enter your name.');
  if (!isEmail(email)) return showError(errorBox, 'Please enter a valid email address.');
  if (kind === 'register' && password.length < 8) return showError(errorBox, 'Your password needs at least 8 characters.');
  if (!password) return showError(errorBox, 'Please enter your password.');

  submit.disabled = true;
  const label = submit.innerHTML;
  submit.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${kind === 'login' ? 'Logging in…' : 'Creating account…'}`;
  try {
    await menuReady;
    if (backendConnected) {
      const body = kind === 'login' ? { email, password } : { name, email, password };
      const { ok, status, data: res } = await apiFetch(`/auth/${kind}`, { method: 'POST', body, auth: false });
      if (!ok) {
        return showError(errorBox, status === 429 ? 'Too many attempts. Please wait a bit and try again.'
          : errorMessageFrom(res, kind === 'login' ? 'Wrong email or password.' : 'Could not create your account.'));
      }
      startSession({ mode: 'api', token: res.token, user: res.user });
    } else {
      const users = readJSON(KEYS.users, {}) || {};
      const hash = await hashPassword(email, password);
      if (kind === 'register') {
        if (users[email]) return showError(errorBox, 'An account with this email already exists. Please log in.');
        users[email] = { name, email, hash };
        writeJSON(KEYS.users, users);
      } else if (!users[email] || users[email].hash !== hash) {
        return showError(errorBox, users[email] ? 'Wrong email or password.' : 'No account with this email yet. Tap “Sign up” to create one.');
      }
      startSession({ mode: 'demo', user: { name: users[email].name, email } });
    }
    form.reset();
  } catch (error) {
    console.warn('Auth failed:', error);
    showError(errorBox, 'Could not reach the server. Please try again.');
  } finally {
    submit.disabled = false;
    submit.innerHTML = label;
  }
}

function startSession(newSession) {
  session = newSession;
  writeJSON(KEYS.session, session);
  unlockSite();
}

function unlockSite() {
  const name = session.user.name || session.user.email;
  userName.textContent = name.split(' ')[0];
  userAvatar.textContent = name.trim().charAt(0).toUpperCase() || '?';
  deliveryForm.customer_name.value = session.user.name || '';
  document.body.classList.remove('is-locked');
  authScreen.hidden = true;
  site.removeAttribute('aria-hidden');
  site.inert = false;
  window.scrollTo(0, 0);
  startCarousel();
}

function lockSite(message = '') {
  document.body.classList.add('is-locked');
  authScreen.hidden = false;
  site.setAttribute('aria-hidden', 'true');
  site.inert = true;
  stopCarousel();
  if (sweetDialog.open) sweetDialog.close();
  if (cartDialog.open) cartDialog.close();
  setAuthTab('login');
  showError(loginForm.querySelector('.form-error'), message);
}

async function logout(message = '') {
  if (session?.mode === 'api') apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
  session = null;
  writeJSON(KEYS.session, null);
  deliveryForm.reset();
  lockSite(message);
}

async function restoreSession() {
  const saved = readJSON(KEYS.session, null);
  if (!saved?.user) return lockSite();
  if (saved.mode === 'api' && backendConnected && saved.token) {
    session = saved;
    try {
      const { ok, data } = await apiFetch('/auth/me');
      if (ok) { session.user = data.user; writeJSON(KEYS.session, session); return unlockSite(); }
    } catch (error) { /* fall through */ }
    session = null;
    writeJSON(KEYS.session, null);
    return lockSite('Please log in again.');
  }
  if (saved.mode === 'demo' && !backendConnected) {
    session = saved;
    return unlockSite();
  }
  writeJSON(KEYS.session, null);
  lockSite();
}

// ------------------------------------------------------------- loading --
async function loadMenu() {
  const apiBaseUrl = getApiBase();
  if (apiBaseUrl && location.protocol !== 'file:') {
    try {
      const { ok, status, data } = await apiFetch('/sweets', { auth: false });
      if (!ok) throw new Error(`Menu API returned ${status}`);
      if (!Array.isArray(data)) throw new Error('Menu API must return a JSON array');
      const loaded = data.map(normalizeSweet);
      if (loaded.some(s => s === null)) throw new Error('A sweet is missing its id, name or price');
      if (loaded.length) sweets = loaded;
      backendConnected = true;
    } catch (error) {
      console.warn('Backend unavailable, using demo mode:', error);
    }
  }
  [...cart.keys()].forEach(id => { if (!findSweet(id)) cart.delete(id); });
  [...favourites].forEach(id => { if (!findSweet(id)) favourites.delete(id); });
  saveCart();
  saveFavourites();
  renderCategoryChips();
  renderSweets();
  menuNote.dataset.mode = backendConnected ? 'backend' : 'demo';
  menuNote.textContent = backendConnected
    ? 'Live menu from the shop. Prices in Egyptian pounds.'
    : 'Demo mode: sample menu, accounts saved in this browser, and simulated payments.';
  authMode.textContent = backendConnected
    ? '🔒 Your account is stored securely on our server.'
    : 'Demo mode: your account is saved only in this browser. Sign up first, then log in.';
}

// --------------------------------------------------------------- events --
loginForm.addEventListener('submit', event => handleAuth(event, 'login'));
registerForm.addEventListener('submit', event => handleAuth(event, 'register'));
authScreen.addEventListener('click', event => {
  const tab = event.target.closest('[data-auth-tab]');
  if (tab) setAuthTab(tab.dataset.authTab);
  const toggle = event.target.closest('[data-toggle-password]');
  if (toggle) {
    const input = toggle.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide' : 'Show';
    toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  }
});
$('#logout-button').addEventListener('click', () => logout());

document.addEventListener('error', event => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.hasAttribute('data-fallback')) img.remove();
}, true);

document.addEventListener('click', event => {
  const plus = event.target.closest('[data-qty-plus]');
  const minus = event.target.closest('[data-qty-minus]');
  const remove = event.target.closest('[data-cart-remove]');
  if (plus) changeQty(plus.dataset.qtyPlus, 1);
  if (minus) changeQty(minus.dataset.qtyMinus, -1);
  if (remove) setQty(remove.dataset.cartRemove, 0);
});

[searchInput, priceFilter, sortFilter].forEach(control => {
  control.addEventListener(control === searchInput ? 'input' : 'change', renderSweets);
});
categoryChips.addEventListener('click', event => {
  const chip = event.target.closest('[data-category]');
  if (!chip) return;
  activeCategory = chip.dataset.category;
  renderCategoryChips();
  renderSweets();
});
favoritesToggle.addEventListener('click', () => {
  const active = favoritesToggle.getAttribute('aria-pressed') !== 'true';
  favoritesToggle.setAttribute('aria-pressed', String(active));
  favoritesToggle.querySelector('span').textContent = active ? '♥' : '♡';
  renderSweets();
});
sweetGrid.addEventListener('click', event => {
  const favoriteButton = event.target.closest('[data-favorite]');
  const detailsButton = event.target.closest('[data-details]');
  if (favoriteButton) toggleFavourite(favoriteButton.dataset.favorite);
  if (detailsButton) showDetails(detailsButton.dataset.details);
  if (!event.target.closest('button') && event.target.closest('.sweet-photo')) {
    const card = event.target.closest('.sweet-card');
    const id = card?.querySelector('[data-details]')?.dataset.details;
    if (id) showDetails(id);
  }
});
$('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  priceFilter.value = 'all';
  sortFilter.value = 'featured';
  activeCategory = 'all';
  favoritesToggle.setAttribute('aria-pressed', 'false');
  favoritesToggle.querySelector('span').textContent = '♡';
  renderCategoryChips();
  renderSweets();
  searchInput.focus();
});

$('#dialog-close').addEventListener('click', () => sweetDialog.close());
sweetDialog.addEventListener('click', event => {
  if (event.target === sweetDialog) sweetDialog.close();
  if (event.target.closest('[data-open-cart]')) openCart();
});
sweetDialog.addEventListener('close', () => { if (!cartDialog.open) document.body.classList.remove('dialog-open'); });

cartToggle.addEventListener('click', openCart);
$('#cart-close').addEventListener('click', () => cartDialog.close());
cartDialog.addEventListener('click', event => {
  if (event.target === cartDialog || event.target.closest('[data-close-cart]')) cartDialog.close();
  const go = event.target.closest('[data-go-step]');
  if (go) goStep(go.dataset.goStep);
});
cartDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (!cartDialog.querySelector('[data-step="success"]').hidden) goStep('cart');
});
toDelivery.addEventListener('click', () => { if (cartTotals().lines.length) goStep('delivery'); });
deliveryForm.addEventListener('submit', submitDelivery);
paymentForm.addEventListener('submit', submitPayment);
paymentForm.addEventListener('change', event => { if (event.target.name === 'method') updatePaymentPanels(); });
paymentForm.addEventListener('input', event => {
  const input = event.target;
  if (input.name === 'card_number') {
    input.value = digitsOnly(input.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
  }
  if (input.name === 'expiry') {
    let v = digitsOnly(input.value).slice(0, 4);
    if (v.length === 1 && Number(v) > 1) v = `0${v}`;
    input.value = v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v;
  }
  if (input.name === 'cvv') input.value = digitsOnly(input.value).slice(0, 4);
  if (input.name === 'wallet_phone') input.value = digitsOnly(input.value).slice(0, 11);
  if (['card_number', 'card_name', 'expiry'].includes(input.name)) updateCardPreview();
});

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mainNav.classList.toggle('is-open', open);
});
mainNav.addEventListener('click', event => {
  if (event.target.closest('a')) {
    mainNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
  }
});

// ---------------------------------------------------------- hero carousel --
const heroCarousel = $('#hero-carousel');
const heroSlides = [...heroCarousel.querySelectorAll('[data-hero-slide]')];
const heroDots = [...heroCarousel.querySelectorAll('[data-hero-go]')];
const carouselToggle = $('#hero-carousel-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeSlide = 0;
let carouselTimer = null;
let userPausedCarousel = reducedMotion.matches;
let pointerInsideCarousel = false;
let focusInsideCarousel = false;

function updateCarouselToggle() {
  carouselToggle.setAttribute('aria-pressed', String(userPausedCarousel));
  carouselToggle.setAttribute('aria-label', userPausedCarousel ? 'Resume photo slideshow' : 'Pause photo slideshow');
  carouselToggle.querySelector('span').textContent = userPausedCarousel ? '▶' : 'Ⅱ';
}

function stopCarousel() {
  if (carouselTimer !== null) window.clearInterval(carouselTimer);
  carouselTimer = null;
}

function startCarousel() {
  stopCarousel();
  if (!session || userPausedCarousel || pointerInsideCarousel || focusInsideCarousel || document.hidden || heroSlides.length < 2) return;
  carouselTimer = window.setInterval(() => showSlide(activeSlide + 1), 6000);
}

function showSlide(index) {
  activeSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, i) => {
    const active = i === activeSlide;
    slide.classList.toggle('is-active', active);
    slide.setAttribute('aria-hidden', String(!active));
  });
  heroDots.forEach((dot, i) => {
    const active = i === activeSlide;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-pressed', String(active));
  });
  startCarousel();
}

heroCarousel.addEventListener('click', event => {
  if (event.target.closest('[data-hero-prev]')) showSlide(activeSlide - 1);
  if (event.target.closest('[data-hero-next]')) showSlide(activeSlide + 1);
  const dot = event.target.closest('[data-hero-go]');
  if (dot) showSlide(Number(dot.dataset.heroGo));
});
carouselToggle.addEventListener('click', () => {
  userPausedCarousel = !userPausedCarousel;
  updateCarouselToggle();
  if (userPausedCarousel) stopCarousel();
  else startCarousel();
});
heroCarousel.addEventListener('mouseenter', () => { pointerInsideCarousel = true; stopCarousel(); });
heroCarousel.addEventListener('mouseleave', () => { pointerInsideCarousel = false; startCarousel(); });
heroCarousel.addEventListener('focusin', () => { focusInsideCarousel = true; stopCarousel(); });
heroCarousel.addEventListener('focusout', event => {
  if (!heroCarousel.contains(event.relatedTarget)) { focusInsideCarousel = false; startCarousel(); }
});
document.addEventListener('visibilitychange', () => (document.hidden ? stopCarousel() : startCarousel()));

// ---------------------------------------------------------------- start --
site.inert = true;
$('#current-year').textContent = new Date().getFullYear();
$('#free-delivery-amount').textContent = money.format(config.freeDeliveryFrom);
updateCarouselToggle();
showSlide(0);
updatePaymentPanels();
updateCardPreview();
renderCategoryChips();
renderSweets();
const menuReady = loadMenu();
menuReady.then(restoreSession);

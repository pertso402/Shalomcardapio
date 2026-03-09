// ─── SUPABASE ──────────────────────────────────────────────────────────────────
const SUPABASE_URL = 'https://qlgfykalfqtwvhqkpahu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_616Kmkxf_joBhj4jVUWDJA_Og_OXbOx';
// supabase client is initialized inside DOMContentLoaded to ensure the CDN library is ready
let supabase;

// ─── CART STATE ──────────────────────────────────────────────────────────────
let cart = [];

function cartTotal() {
  return cart.reduce((sum, it) => sum + it.price * it.qty, 0);
}

function cartCount() {
  return cart.reduce((sum, it) => sum + it.qty, 0);
}

function addToCart(item) {
  const existing = cart.find(c => c.id === item.id && c.configKey === item.configKey);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  updateCartUI();
  showToast('✓ Item adicionado!');
  showUpsell();
}

function removeFromCart(cartId) {
  cart = cart.filter(c => c.cartId !== cartId);
  updateCartUI();
  renderCartItems();
}

function changeQty(cartId, delta) {
  const item = cart.find(c => c.cartId === cartId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(c => c.cartId !== cartId);
  }
  updateCartUI();
  renderCartItems();
}

function updateCartUI() {
  const count = cartCount();
  const total = cartTotal();

  // Header badge
  const badge = document.getElementById('cart-badge');
  if (badge) { badge.textContent = count; badge.classList.toggle('show', count > 0); }

  // Floating cart
  const fc = document.getElementById('floating-cart');
  const fcCount = document.getElementById('fc-count');
  const fcTotal = document.getElementById('fc-total');
  if (fc) {
    fc.classList.toggle('show', count > 0);
    if (fcCount) fcCount.textContent = count;
    if (fcTotal) fcTotal.textContent = fmt(total);
  }
}

// ─── FORMAT ──────────────────────────────────────────────────────────────────
function fmt(val) {
  return 'R$ ' + val.toFixed(2).replace('.', ',');
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ─── UPSELL ──────────────────────────────────────────────────────────────────
let upsellTimer;
function showUpsell() {
  const p = document.getElementById('upsell-popup');
  if (!p) return;
  p.classList.add('show');
  clearTimeout(upsellTimer);
  upsellTimer = setTimeout(() => p.classList.remove('show'), 5000);
}

function closeUpsell() {
  document.getElementById('upsell-popup')?.classList.remove('show');
}

// ─── OVERLAY HELPERS ─────────────────────────────────────────────────────────
function showOverlay() { document.getElementById('overlay')?.classList.add('show'); }
function hideOverlay() { document.getElementById('overlay')?.classList.remove('show'); }

function openModal(id) { document.getElementById(id)?.classList.add('show'); showOverlay(); }
function closeModal(id) { document.getElementById(id)?.classList.remove('show'); hideOverlay(); }

// ─── CART DRAWER ─────────────────────────────────────────────────────────────
function openCart() {
  renderCartItems();
  openModal('cart-modal');
}

function renderCartItems() {
  const container = document.getElementById('cart-items-container');
  const emptyEl = document.getElementById('cart-empty');
  const summaryEl = document.getElementById('cart-summary');
  const checkoutBtn = document.getElementById('cart-checkout-btn');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '';
    if (emptyEl) emptyEl.style.display = 'block';
    if (summaryEl) summaryEl.style.display = 'none';
    if (checkoutBtn) checkoutBtn.style.display = 'none';
    return;
  }

  if (emptyEl) emptyEl.style.display = 'none';
  if (summaryEl) summaryEl.style.display = 'block';
  if (checkoutBtn) checkoutBtn.style.display = 'flex';

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji || '🍽️'}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        ${item.desc ? `<div class="cart-item-desc">${item.desc}</div>` : ''}
        <div class="cart-item-price">${fmt(item.price * item.qty)}</div>
      </div>
      <div class="cart-qty-ctrl">
        <button class="cq-btn remove" onclick="changeQty('${item.cartId}', -1)">−</button>
        <span class="cq-num">${item.qty}</span>
        <button class="cq-btn" onclick="changeQty('${item.cartId}', 1)">+</button>
      </div>
    </div>
  `).join('');

  // Summary
  const sub = cartTotal();
  const total = sub + DELIVERY_FEE;
  const delivType = document.querySelector('.toggle-btn.active')?.dataset.type;
  const fee = delivType === 'retirada' ? 0 : DELIVERY_FEE;
  const finalTotal = sub + fee;

  document.getElementById('cart-subtotal').textContent = fmt(sub);
  document.getElementById('cart-fee').textContent = fmt(fee);
  document.getElementById('cart-total').textContent = fmt(finalTotal);
}

// ─── CATEGORY NAV ────────────────────────────────────────────────────────────
function initCatNav() {
  const btns = document.querySelectorAll('.cat-btn');
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const target = document.getElementById('sec-' + btn.dataset.cat);
      if (target) {
        const offset = target.getBoundingClientRect().top + window.scrollY - 140;
        window.scrollTo({ top: offset, behavior: 'smooth' });
      }
    });
  });

  // Scroll spy
  const sections = document.querySelectorAll('.menu-section[id]');
  window.addEventListener('scroll', () => {
    let active = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 180) active = sec.id.replace('sec-', '');
    });
    btns.forEach(btn => btn.classList.toggle('active', btn.dataset.cat === active));
  }, { passive: true });
}

// ─── CONFIGURATOR ────────────────────────────────────────────────────────────
let configState = {};

function openPizzaConfig(item) {
  configState = {
    type: 'pizza',
    item,
    size: PIZZA_SIZES[1],
    flavor: item.name,
    border: PIZZA_BORDERS[0],
    qty: 1,
  };
  renderPizzaConfig();
  openModal('config-modal');
}

function renderPizzaConfig() {
  const body = document.getElementById('config-modal-body');
  const cs = configState;
  const totalPrice = () => (cs.size?.price || 0) + (cs.border?.price || 0);

  body.innerHTML = `
    <div class="config-product-header">
      <div class="config-product-img-icon">🍕</div>
      <div>
        <div style="font-size:17px;font-weight:800;margin-bottom:4px">Pizza ${cs.flavor}</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.6)">Monte sua pizza</div>
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Tamanho <span class="option-required">Obrigatório</span></div>
      <div class="radio-options">
        ${PIZZA_SIZES.map(sz => `
          <div class="radio-option ${cs.size?.label === sz.label ? 'selected' : ''}" onclick="selectPizzaSize('${sz.label}')">
            <div class="radio-option-label">
              <div class="radio-circle"></div>
              <span>${sz.label}</span>
            </div>
            <span class="radio-price">${fmt(sz.price)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Borda <span class="option-optional">Opcional</span></div>
      <div class="radio-options">
        ${PIZZA_BORDERS.map(b => `
          <div class="radio-option ${cs.border?.id === b.id ? 'selected' : ''}" onclick="selectPizzaBorder('${b.id}')">
            <div class="radio-option-label">
              <div class="radio-circle"></div>
              <span>${b.label}</span>
            </div>
            <span class="radio-price">${b.price > 0 ? '+' + fmt(b.price) : 'Grátis'}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Quantidade</div>
      <div class="config-qty">
        <button class="qty-btn" onclick="changeConfigQty(-1)">−</button>
        <span class="qty-num" id="config-qty-num">${cs.qty}</span>
        <button class="qty-btn" onclick="changeConfigQty(1)">+</button>
      </div>
    </div>

    <button class="config-add-btn" id="config-add-btn" onclick="addConfigToCart()">
      <span>Adicionar ao Carrinho</span>
      <span id="config-price">${fmt(totalPrice() * cs.qty)}</span>
    </button>
  `;
}

function selectPizzaSize(label) {
  configState.size = PIZZA_SIZES.find(s => s.label === label);
  renderPizzaConfig();
}

function selectPizzaBorder(id) {
  configState.border = PIZZA_BORDERS.find(b => b.id === id);
  renderPizzaConfig();
}

function openAcaiConfig() {
  configState = {
    type: 'acai',
    size: ACAI_SIZES[3],
    flavor: ACAI_FLAVORS[0],
    calda: ACAI_CALDAS[0],
    acomp: [],
    qty: 1,
  };
  renderAcaiConfig();
  openModal('config-modal');
}

function renderAcaiConfig() {
  const body = document.getElementById('config-modal-body');
  const cs = configState;
  const totalPrice = () => {
    const acompPrice = cs.acomp.reduce((s, a) => s + a.price, 0);
    return (cs.size?.price || 0) + acompPrice;
  };

  body.innerHTML = `
    <div class="config-product-header">
      <div class="config-product-img-icon">🥤</div>
      <div>
        <div style="font-size:17px;font-weight:800;margin-bottom:4px">Açaí Personalizado</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.6)">Monte do seu jeito!</div>
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Tamanho <span class="option-required">Obrigatório</span></div>
      <div class="radio-options">
        ${ACAI_SIZES.map(sz => `
          <div class="radio-option ${cs.size?.ml === sz.ml ? 'selected' : ''}" onclick="selectAcaiSize(${sz.ml})">
            <div class="radio-option-label">
              <div class="radio-circle"></div>
              <span>${sz.ml}ml</span>
            </div>
            <span class="radio-price">${fmt(sz.price)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Sabor <span class="option-required">Obrigatório</span></div>
      <div class="radio-options">
        ${ACAI_FLAVORS.map(f => `
          <div class="radio-option ${cs.flavor === f ? 'selected' : ''}" onclick="selectAcaiFlavor('${f}')">
            <div class="radio-option-label">
              <div class="radio-circle"></div>
              <span>${f}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Calda Cortesia <span class="option-required">Escolha 1</span></div>
      <div class="radio-options">
        ${ACAI_CALDAS.map(c => `
          <div class="radio-option ${cs.calda === c ? 'selected' : ''}" onclick="selectAcaiCalda('${c}')">
            <div class="radio-option-label">
              <div class="radio-circle"></div>
              <span>${c}</span>
            </div>
            <span class="radio-price">Grátis</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Acompanhamentos <span class="option-optional">Adicionais</span></div>
      <div class="checkbox-options">
        ${ACAI_ACOMP.map((a, i) => `
          <div class="checkbox-option ${cs.acomp.find(x => x.name === a.name) ? 'selected' : ''}" onclick="toggleAcaiAcomp(${i})">
            <div class="checkbox-option-label">
              <div class="checkbox-box"></div>
              <span>${a.name}</span>
            </div>
            <span class="radio-price">+${fmt(a.price)}</span>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="config-option-group">
      <div class="config-option-title">Quantidade</div>
      <div class="config-qty">
        <button class="qty-btn" onclick="changeConfigQty(-1)">−</button>
        <span class="qty-num" id="config-qty-num">${cs.qty}</span>
        <button class="qty-btn" onclick="changeConfigQty(1)">+</button>
      </div>
    </div>

    <button class="config-add-btn" onclick="addConfigToCart()">
      <span>Adicionar ao Carrinho</span>
      <span id="config-price">${fmt(totalPrice() * cs.qty)}</span>
    </button>
  `;
}

function selectAcaiSize(ml) {
  configState.size = ACAI_SIZES.find(s => s.ml === ml);
  renderAcaiConfig();
}

function selectAcaiFlavor(flavor) {
  configState.flavor = flavor;
  renderAcaiConfig();
}

function selectAcaiCalda(calda) {
  configState.calda = calda;
  renderAcaiConfig();
}

function toggleAcaiAcomp(idx) {
  const a = ACAI_ACOMP[idx];
  const existing = configState.acomp.findIndex(x => x.name === a.name);
  if (existing >= 0) {
    configState.acomp.splice(existing, 1);
  } else {
    configState.acomp.push(a);
  }
  renderAcaiConfig();
}

function changeConfigQty(delta) {
  configState.qty = Math.max(1, (configState.qty || 1) + delta);
  const el = document.getElementById('config-qty-num');
  if (el) el.textContent = configState.qty;
  updateConfigPrice();
}

function updateConfigPrice() {
  const el = document.getElementById('config-price');
  if (!el) return;
  const cs = configState;
  let price = 0;
  if (cs.type === 'pizza') price = (cs.size?.price || 0) + (cs.border?.price || 0);
  else if (cs.type === 'acai') price = (cs.size?.price || 0) + cs.acomp.reduce((s, a) => s + a.price, 0);
  el.textContent = fmt(price * cs.qty);
}

function addConfigToCart() {
  const cs = configState;
  let name, desc, price, emoji, configKey;

  if (cs.type === 'pizza') {
    price = (cs.size?.price || 0) + (cs.border?.price || 0);
    name = `Pizza ${cs.flavor} (${cs.size?.label})`;
    emoji = '🍕';
    const extras = [];
    if (cs.border?.id !== 'none') extras.push(cs.border.label);
    desc = extras.length ? extras.join(', ') : '';
    configKey = `pizza-${cs.flavor}-${cs.size?.label}-${cs.border?.id}`;
  } else if (cs.type === 'acai') {
    const acompPrice = cs.acomp.reduce((s, a) => s + a.price, 0);
    price = (cs.size?.price || 0) + acompPrice;
    name = `Açaí ${cs.size?.ml}ml — ${cs.flavor}`;
    emoji = '🥤';
    const parts = [`Calda: ${cs.calda}`];
    if (cs.acomp.length) parts.push(cs.acomp.map(a => a.name).join(', '));
    desc = parts.join(' | ');
    configKey = `acai-${cs.size?.ml}-${cs.flavor}-${cs.calda}-${cs.acomp.map(a=>a.name).join(',')}`;
  } else {
    closeModal('config-modal');
    return;
  }

  // Add single item with the chosen qty
  cart.push({ cartId: Date.now() + Math.random(), name, desc, price, emoji, qty: cs.qty, configKey });
  updateCartUI();
  showToast('✓ Item adicionado!');
  showUpsell();
  closeModal('config-modal');
}

function addSimpleToCart(item) {
  addToCart({
    cartId: Date.now() + Math.random(),
    name: item.name,
    desc: item.desc || '',
    price: item.price,
    emoji: item.emoji || '🍽️',
    qty: 1,
    configKey: item.id,
  });
}

// ─── CHECKOUT ────────────────────────────────────────────────────────────────
let deliveryType = 'delivery';
let paymentType = 'pix';

function initCheckout() {
  // Delivery toggles
  document.querySelectorAll('.toggle-btn[data-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.toggle-btn[data-type]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      deliveryType = btn.dataset.type;
      const addrSection = document.getElementById('address-section');
      if (addrSection) addrSection.style.display = deliveryType === 'retirada' ? 'none' : 'block';
      renderCartItems();
    });
  });

  // Payment buttons
  document.querySelectorAll('.pay-btn[data-pay]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pay-btn[data-pay]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      paymentType = btn.dataset.pay;
      const changeField = document.getElementById('change-field');
      if (changeField) changeField.classList.toggle('show', paymentType === 'dinheiro');
    });
  });
}

// openCheckout is defined below (single canonical version)

async function submitOrder() {
  // Validate
  const name = document.getElementById('f-name')?.value.trim();
  const phone = document.getElementById('f-phone')?.value.trim();
  const addr = document.getElementById('f-addr')?.value.trim();
  const num = document.getElementById('f-num')?.value.trim();
  const bairro = document.getElementById('f-bairro')?.value.trim();

  if (!name || !phone) {
    showToast('⚠️ Preencha nome e telefone!');
    return;
  }
  if (deliveryType === 'delivery' && (!addr || !num || !bairro)) {
    showToast('⚠️ Preencha o endereço completo!');
    return;
  }
  if (cart.length === 0) {
    showToast('⚠️ Carrinho vazio!');
    return;
  }

  // Change button state to loading
  const btn = document.querySelector('.checkout-submit-btn');
  const oldBtnHtml = btn.innerHTML;
  btn.innerHTML = '<span>⏳</span><span>Processando...</span>';
  btn.disabled = true;

  const fee = deliveryType === 'retirada' ? 0 : DELIVERY_FEE;
  const subtotal = cartTotal();
  const total = subtotal + fee;
  const change = document.getElementById('f-change')?.value.trim() || '';
  const comp = document.getElementById('f-comp')?.value.trim() || '';

  const orderData = {
    status: 'novo',
    customer: { name, phone },
    address: deliveryType === 'delivery' ? { addr, num, bairro, comp } : null,
    delivery_type: deliveryType,
    payment: paymentType,
    change_amount: paymentType === 'dinheiro' ? change : '',
    items: cart.map(c => ({ ...c })),
    subtotal,
    fee,
    total,
  };

  try {
    const { data, error } = await supabase
      .from('pedidos')
      .insert([orderData])
      .select();

    if (error) throw error;

    // Clear cart
    cart = [];
    updateCartUI();
    closeModal('checkout-modal');

    // Show success
    document.getElementById('success-order-num').textContent = `#${data[0].numeric_id}`;
    document.getElementById('success-screen').classList.add('show');
  } catch (error) {
    console.error('Erro ao enviar pedido:', error);
    showToast('⚠️ Erro ao processar pedido. Tente novamente.');
  } finally {
    btn.innerHTML = oldBtnHtml;
    btn.disabled = false;
  }
}

function closeSuccess() {
  document.getElementById('success-screen').classList.remove('show');
}

// ─── OPEN CHECKOUT ───────────────────────────────────────────────────────────
function openCheckout() {
  closeModal('cart-modal');
  const fee = deliveryType === 'retirada' ? 0 : DELIVERY_FEE;
  const total = cartTotal() + fee;
  setTimeout(() => {
    openModal('checkout-modal');
    const el = document.getElementById('checkout-total-val');
    if (el) el.textContent = fmt(total);
  }, 300);
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Initialize Supabase ONLY after the CDN library has loaded
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  initCatNav();
  initCheckout();
  updateCartUI();

  document.getElementById('overlay')?.addEventListener('click', () => {
    closeModal('cart-modal');
    closeModal('config-modal');
    closeModal('checkout-modal');
  });
});

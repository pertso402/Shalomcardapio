// ─── SUPABASE SHIM ──────────────────────────────────────────────────────────
var SUPABASE_URL = 'https://qlgfykalfqtwvhqkpahu.supabase.co';
var SUPABASE_KEY = 'sb_publishable_616Kmkxf_joBhj4jVUWDJA_Og_OXbOx';
var supabase;

// ─── CART STATE ──────────────────────────────────────────────────────────────
var cart = [];

function cartTotal() {
  var total = 0;
  for (var i = 0; i < cart.length; i++) {
    total += cart[i].price * cart[i].qty;
  }
  return total;
}

function cartCount() {
  var count = 0;
  for (var i = 0; i < cart.length; i++) {
    count += cart[i].qty;
  }
  return count;
}

// Clone helper for ES5
function clone(obj) {
  var target = {};
  for (var i in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, i)) {
      target[i] = obj[i];
    }
  }
  return target;
}

function addToCart(item) {
  var existing = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === item.id && cart[i].configKey === item.configKey) {
      existing = cart[i];
      break;
    }
  }

  if (existing) {
    existing.qty++;
  } else {
    var newItem = clone(item);
    newItem.qty = 1;
    cart.push(newItem);
  }
  updateCartUI();
  showToast('✓ Item adicionado!');
  showUpsell();
}

function removeFromCart(cartId) {
  var newCart = [];
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].cartId !== cartId) newCart.push(cart[i]);
  }
  cart = newCart;
  updateCartUI();
  renderCartItems();
}

function changeQty(cartId, delta) {
  var item = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].cartId === cartId) {
      item = cart[i];
      break;
    }
  }
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(cartId);
  } else {
    updateCartUI();
    renderCartItems();
  }
}

function updateCartUI() {
  var count = cartCount();
  var total = cartTotal();

  var badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = count;
    if (count > 0) badge.classList.add('show');
    else badge.classList.remove('show');
  }

  var fc = document.getElementById('floating-cart');
  var fcCount = document.getElementById('fc-count');
  var fcTotal = document.getElementById('fc-total');
  if (fc) {
    if (count > 0) fc.classList.add('show');
    else fc.classList.remove('show');
    if (fcCount) fcCount.textContent = count;
    if (fcTotal) fcTotal.textContent = fmt(total);
  }
}

// ─── FORMAT ──────────────────────────────────────────────────────────────────
function fmt(val) {
  return 'R$ ' + val.toFixed(2).replace('.', ',');
}

// ─── TOAST ───────────────────────────────────────────────────────────────────
var toastTimer;
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    t.classList.remove('show');
  }, 2200);
}

// ─── UPSELL ──────────────────────────────────────────────────────────────────
var upsellTimer;
function showUpsell() {
  var p = document.getElementById('upsell-popup');
  if (!p) return;
  p.classList.add('show');
  clearTimeout(upsellTimer);
  upsellTimer = setTimeout(function() {
    p.classList.remove('show');
  }, 6000);
}

function closeUpsell() {
  var up = document.getElementById('upsell-popup');
  if (up) up.classList.remove('show');
}

// ─── OVERLAY HELPERS ─────────────────────────────────────────────────────────
function showOverlay() { 
  var ov = document.getElementById('overlay');
  if (ov) ov.classList.add('show'); 
}
function hideOverlay() { 
  var ov = document.getElementById('overlay');
  if (ov) ov.classList.remove('show'); 
}

function openModal(id) { 
  var m = document.getElementById(id);
  if (m) m.classList.add('show'); 
  showOverlay(); 
}
function closeModal(id) { 
  var m = document.getElementById(id);
  if (m) m.classList.remove('show'); 
  hideOverlay(); 
}

// ─── CART DRAWER ─────────────────────────────────────────────────────────────
function openCart() {
  renderCartItems();
  openModal('cart-modal');
}

function renderCartItems() {
  var container = document.getElementById('cart-items-container');
  var emptyEl = document.getElementById('cart-empty');
  var summaryEl = document.getElementById('cart-summary');
  var checkoutBtn = document.getElementById('cart-checkout-btn');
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
  if (checkoutBtn) checkoutBtn.style.display = 'block';

  var html = '';
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    html += '<div class="cart-item">' +
      '<div class="cart-item-emoji">' + (item.emoji || '🍽️') + '</div>' +
      '<div class="cart-item-info">' +
        '<div class="cart-item-name">' + item.name + '</div>' +
        (item.desc ? '<div class="cart-item-desc">' + item.desc + '</div>' : '') +
        '<div class="cart-item-price">' + fmt(item.price * item.qty) + '</div>' +
      '</div>' +
      '<div class="cart-qty-ctrl">' +
        '<button class="cq-btn remove" onclick="changeQty(\'' + item.cartId + '\', -1)">−</button>' +
        '<span class="cq-num">' + item.qty + '</span>' +
        '<button class="cq-btn" onclick="changeQty(\'' + item.cartId + '\', 1)">+</button>' +
      '</div>' +
    '</div>';
  }
  container.innerHTML = html;

  // Summary
  var sub = cartTotal();
  var delivBtn = document.querySelector('.toggle-btn.active');
  var delivType = delivBtn ? delivBtn.dataset.type : 'delivery';
  var fee = delivType === 'retirada' ? 0 : DELIVERY_FEE;
  var finalTotal = sub + fee;

  var subEl = document.getElementById('cart-subtotal');
  var feeEl = document.getElementById('cart-fee');
  var totalEl = document.getElementById('cart-total');
  if (subEl) subEl.textContent = fmt(sub);
  if (feeEl) feeEl.textContent = fmt(fee);
  if (totalEl) totalEl.textContent = fmt(finalTotal);
}

// ─── CATEGORY NAV ────────────────────────────────────────────────────────────
function initCatNav() {
  var btns = document.querySelectorAll('.cat-btn');
  for (var i = 0; i < btns.length; i++) {
    (function(btn) {
      btn.addEventListener('click', function() {
        for (var j = 0; j < btns.length; j++) btns[j].classList.remove('active');
        btn.classList.add('active');
        var target = document.getElementById('sec-' + btn.dataset.cat);
        if (target) {
          var offset = target.getBoundingClientRect().top + window.scrollY - 140;
          window.scrollTo({ top: offset, behavior: 'smooth' });
        }
      });
    })(btns[i]);
  }

  // Scroll spy
  window.addEventListener('scroll', function() {
    var secs = document.querySelectorAll('.menu-section[id]');
    var active = '';
    for (var i = 0; i < secs.length; i++) {
      if (window.scrollY >= secs[i].offsetTop - 180) {
        active = secs[i].id.replace('sec-', '');
      }
    }
    for (var j = 0; j < btns.length; j++) {
      if (btns[j].dataset.cat === active) btns[j].classList.add('active');
      else btns[j].classList.remove('active');
    }
  }, { passive: true });
}

// ─── CONFIGURATOR ────────────────────────────────────────────────────────────
var configState = {};

function openPizzaConfig(item) {
  configState = {
    type: 'pizza',
    item: item,
    size: PIZZA_SIZES[1],
    flavor: item.name,
    border: PIZZA_BORDERS[0],
    qty: 1
  };
  renderPizzaConfig();
  openModal('config-modal');
}

function renderPizzaConfig() {
  var body = document.getElementById('config-modal-body');
  var cs = configState;
  var totalPrice = function() { 
    return (cs.size ? cs.size.price : 0) + (cs.border ? cs.border.price : 0);
  };

  var sizesHtml = '';
  for (var i = 0; i < PIZZA_SIZES.length; i++) {
    var sz = PIZZA_SIZES[i];
    var isSel = (cs.size && cs.size.label === sz.label);
    sizesHtml += '<div class="radio-option ' + (isSel ? 'selected' : '') + '" onclick="selectPizzaSize(\'' + sz.label + '\')">' +
      '<div class="radio-option-label"><div class="radio-circle"></div><span>' + sz.label + '</span></div>' +
      '<span class="radio-price">' + fmt(sz.price) + '</span></div>';
  }

  var bordersHtml = '';
  for (var i = 0; i < PIZZA_BORDERS.length; i++) {
    var b = PIZZA_BORDERS[i];
    var isSel = (cs.border && cs.border.id === b.id);
    bordersHtml += '<div class="radio-option ' + (isSel ? 'selected' : '') + '" onclick="selectPizzaBorder(\'' + b.id + '\')">' +
      '<div class="radio-option-label"><div class="radio-circle"></div><span>' + b.label + '</span></div>' +
      '<span class="radio-price">' + (b.price > 0 ? '+' + fmt(b.price) : 'Grátis') + '</span></div>';
  }

  body.innerHTML = '<div class="config-product-header"><div class="config-product-img-icon">🍕</div>' +
    '<div><div style="font-size:17px;font-weight:800;margin-bottom:4px">Pizza ' + cs.flavor + '</div>' +
    '<div style="font-size:12px;color:rgba(255,255,255,0.6)">Monte sua pizza</div></div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Tamanho <span class="option-required">Obrigatório</span></div>' +
    '<div class="radio-options">' + sizesHtml + '</div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Borda <span class="option-optional">Opcional</span></div>' +
    '<div class="radio-options">' + bordersHtml + '</div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Quantidade</div>' +
    '<div class="config-qty"><button class="qty-btn" onclick="changeConfigQty(-1)">−</button><span class="qty-num" id="config-qty-num">' + cs.qty + '</span>' +
    '<button class="qty-btn" onclick="changeConfigQty(1)">+</button></div></div>' +
    '<button class="config-add-btn" onclick="addConfigToCart()"><span>Adicionar</span>' +
    '<span>' + fmt(totalPrice() * cs.qty) + '</span></button>';
}

function selectPizzaSize(label) {
  for (var i = 0; i < PIZZA_SIZES.length; i++) {
    if (PIZZA_SIZES[i].label === label) { configState.size = PIZZA_SIZES[i]; break; }
  }
  renderPizzaConfig();
}

function selectPizzaBorder(id) {
  for (var i = 0; i < PIZZA_BORDERS.length; i++) {
    if (PIZZA_BORDERS[i].id === id) { configState.border = PIZZA_BORDERS[i]; break; }
  }
  renderPizzaConfig();
}

function openAcaiConfig() {
  configState = {
    type: 'acai',
    size: ACAI_SIZES[3],
    flavor: ACAI_FLAVORS[0],
    calda: ACAI_CALDAS[0],
    acomp: [],
    qty: 1
  };
  renderAcaiConfig();
  openModal('config-modal');
}

function renderAcaiConfig() {
  var body = document.getElementById('config-modal-body');
  var cs = configState;
  var acompPriceTotal = 0;
  for (var i = 0; i < cs.acomp.length; i++) acompPriceTotal += cs.acomp[i].price;
  var unitPrice = (cs.size ? cs.size.price : 0) + acompPriceTotal;

  var sizesHtml = '';
  for (var i = 0; i < ACAI_SIZES.length; i++) {
    var sz = ACAI_SIZES[i];
    var isSel = (cs.size && cs.size.ml === sz.ml);
    sizesHtml += '<div class="radio-option ' + (isSel ? 'selected' : '') + '" onclick="selectAcaiSize(' + sz.ml + ')">' +
      '<div class="radio-option-label"><div class="radio-circle"></div><span>' + sz.ml + 'ml</span></div>' +
      '<span class="radio-price">' + fmt(sz.price) + '</span></div>';
  }

  var caldasHtml = '';
  for (var i = 0; i < ACAI_CALDAS.length; i++) {
    var c = ACAI_CALDAS[i];
    var isSel = (cs.calda === c);
    caldasHtml += '<div class="radio-option ' + (isSel ? 'selected' : '') + '" onclick="selectAcaiCalda(\'' + c + '\')">' +
      '<div class="radio-option-label"><div class="radio-circle"></div><span>' + c + '</span></div>' +
      '<span class="radio-price">Grátis</span></div>';
  }

  var acompHtml = '';
  for (var i = 0; i < ACAI_ACOMP.length; i++) {
    var a = ACAI_ACOMP[i];
    var isSel = false;
    for (var k = 0; k < cs.acomp.length; k++) {
      if (cs.acomp[k].name === a.name) { isSel = true; break; }
    }
    acompHtml += '<div class="checkbox-option ' + (isSel ? 'selected' : '') + '" onclick="toggleAcaiAcomp(' + i + ')">' +
      '<div class="checkbox-option-label"><div class="checkbox-box"></div><span>' + a.name + '</span></div>' +
      '<span class="radio-price">+' + fmt(a.price) + '</span></div>';
  }

  body.innerHTML = '<div class="config-product-header"><div class="config-product-img-icon">🥤</div>' +
    '<div><div style="font-size:17px;font-weight:800;margin-bottom:4px">Açaí Custom</div>' +
    '<div style="font-size:12px;color:rgba(255,255,255,0.6)">Escolha seus acompanhamentos</div></div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Tamanho <span class="option-required">Obrigatório</span></div>' +
    '<div class="radio-options">' + sizesHtml + '</div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Calda <span class="option-required">Escolha 1</span></div>' +
    '<div class="radio-options">' + caldasHtml + '</div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Adicionais <span class="option-optional">Opcional</span></div>' +
    '<div class="checkbox-options">' + acompHtml + '</div></div>' +
    '<div class="config-option-group"><div class="config-option-title">Quantidade</div>' +
    '<div class="config-qty"><button class="qty-btn" onclick="changeConfigQty(-1)">−</button><span class="qty-num" id="config-qty-num">' + cs.qty + '</span>' +
    '<button class="qty-btn" onclick="changeConfigQty(1)">+</button></div></div>' +
    '<button class="config-add-btn" onclick="addConfigToCart()"><span>Adicionar</span>' +
    '<span>' + fmt(unitPrice * cs.qty) + '</span></button>';
}

function selectAcaiSize(ml) {
  for (var i = 0; i < ACAI_SIZES.length; i++) {
    if (ACAI_SIZES[i].ml === ml) { configState.size = ACAI_SIZES[i]; break; }
  }
  renderAcaiConfig();
}
function selectAcaiCalda(calda) { configState.calda = calda; renderAcaiConfig(); }

function toggleAcaiAcomp(idx) {
  var a = ACAI_ACOMP[idx];
  var ex = -1;
  for (var i = 0; i < configState.acomp.length; i++) {
    if (configState.acomp[i].name === a.name) { ex = i; break; }
  }
  if (ex >= 0) configState.acomp.splice(ex, 1);
  else configState.acomp.push(a);
  renderAcaiConfig();
}

function changeConfigQty(delta) {
  configState.qty = Math.max(1, (configState.qty || 1) + delta);
  var el = document.getElementById('config-qty-num');
  if (el) el.textContent = configState.qty;
  updateConfigPrice();
}

function updateConfigPrice() {
  var cs = configState;
  var p = 0;
  if (cs.type === 'pizza') p = (cs.size ? cs.size.price : 0) + (cs.border ? cs.border.price : 0);
  else {
    var ap = 0;
    for (var i = 0; i < cs.acomp.length; i++) ap += cs.acomp[i].price;
    p = (cs.size ? cs.size.price : 0) + ap;
  }
  var el = document.querySelector('.config-add-btn span:last-child');
  if (el) el.textContent = fmt(p * cs.qty);
}

function addConfigToCart() {
  var cs = configState;
  var name, desc, price, emoji, configKey;

  if (cs.type === 'pizza') {
    price = (cs.size ? cs.size.price : 0) + (cs.border ? cs.border.price : 0);
    name = "Pizza " + cs.flavor + " (" + (cs.size ? cs.size.label : "") + ")";
    emoji = '🍕';
    var extras = [];
    if (cs.border && cs.border.id !== 'none') extras.push(cs.border.label);
    desc = extras.length ? extras.join(', ') : '';
    configKey = 'pizza-' + cs.flavor + '-' + (cs.size ? cs.size.label : "") + '-' + (cs.border ? cs.border.id : "");
  } else {
    var ap = 0; var aNames = [];
    for (var i = 0; i < cs.acomp.length; i++) { ap += cs.acomp[i].price; aNames.push(cs.acomp[i].name); }
    price = (cs.size ? cs.size.price : 0) + ap;
    name = "Açaí " + (cs.size ? cs.size.ml : "") + "ml";
    emoji = '🥤';
    var parts = ["Calda: " + cs.calda];
    if (aNames.length) parts.push(aNames.join(', '));
    desc = parts.join(' | ');
    configKey = 'acai-' + (cs.size ? cs.size.ml : "") + '-' + cs.calda + '-' + aNames.join(',');
  }

  cart.push({ cartId: Date.now() + Math.random(), name: name, desc: desc, price: price, emoji: emoji, qty: cs.qty, configKey: configKey });
  updateCartUI();
  showToast('✓ Adicionado!');
  showUpsell();
  closeModal('config-modal');
}

function addSimpleToCart(item) {
  var newItem = { cartId: Date.now() + Math.random(), id: item.id, name: item.name, desc: item.desc || '', price: item.price, emoji: item.emoji || '🍽️', qty: 1, configKey: item.id };
  var ex = null;
  for (var i = 0; i < cart.length; i++) { if (cart[i].id === newItem.id && cart[i].configKey === newItem.configKey) { ex = cart[i]; break; } }
  if (ex) ex.qty++; else cart.push(newItem);
  updateCartUI();
  showToast('✓ Adicionado!');
  showUpsell();
}

// ─── CHECKOUT ────────────────────────────────────────────────────────────────
var deliveryType = 'delivery';
var paymentType = 'pix';

function initCheckout() {
  var dBtns = document.querySelectorAll('.toggle-btn[data-type]');
  for (var i = 0; i < dBtns.length; i++) {
    (function(btn) {
      btn.addEventListener('click', function() {
        for (var j = 0; j < dBtns.length; j++) dBtns[j].classList.remove('active');
        btn.classList.add('active');
        deliveryType = btn.dataset.type;
        var addrSec = document.getElementById('address-section');
        if (addrSec) addrSec.style.display = (deliveryType === 'retirada' ? 'none' : 'block');
        renderCartItems();
      });
    })(dBtns[i]);
  }

  var pBtns = document.querySelectorAll('.pay-btn[data-pay]');
  for (var i = 0; i < pBtns.length; i++) {
    (function(btn) {
      btn.addEventListener('click', function() {
        for (var j = 0; j < pBtns.length; j++) pBtns[j].classList.remove('active');
        btn.classList.add('active');
        paymentType = btn.dataset.pay;
        var cf = document.getElementById('change-field');
        if (cf) { if (paymentType === 'dinheiro') cf.classList.add('show'); else cf.classList.remove('show'); }
      });
    })(pBtns[i]);
  }
}

function submitOrder() {
  var val = function(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
  var name = val('f-name'); var phone = val('f-phone');
  if (!name || !phone) { showToast('⚠️ Nome e Telefone obrigatórios!'); return; }
  
  var sub = cartTotal(); var fee = (deliveryType === 'retirada' ? 0 : DELIVERY_FEE);
  var orderData = {
    status: 'novo',
    customer: { name: name, phone: phone },
    address: (deliveryType === 'delivery' ? { addr: val('f-addr'), num: val('f-num'), bairro: val('f-bairro'), comp: val('f-comp') } : null),
    delivery_type: deliveryType, payment: paymentType,
    change_amount: (paymentType === 'dinheiro' ? val('f-change') : ''),
    items: cart, subtotal: sub, fee: fee, total: sub + fee
  };

  if (!supabase) { alert('Erro de conexão.'); return; }
  var btn = document.querySelector('.checkout-submit-btn');
  btn.disabled = true;

  supabase.from('pedidos').insert([orderData]).select()
    .then(function(res) {
      if (res.error) throw res.error;
      cart = []; updateCartUI(); closeModal('checkout-modal');
      document.getElementById('success-order-num').textContent = '#' + res.data[0].numeric_id;
      document.getElementById('success-screen').classList.add('show');
    }).catch(function(err) { console.error(err); showToast('⚠️ Erro ao enviar.'); })
    .finally(function() { btn.disabled = false; });
}

function closeSuccess() { var s = document.getElementById('success-screen'); if (s) s.classList.remove('show'); }

function openCheckout() {
  closeModal('cart-modal');
  var fee = (deliveryType === 'retirada' ? 0 : DELIVERY_FEE);
  var total = cartTotal() + fee;
  setTimeout(function() {
    openModal('checkout-modal');
    var el = document.getElementById('checkout-total-val');
    if (el) el.textContent = fmt(total);
  }, 300);
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
window.addEventListener('load', function() {
  try { if (window.supabase) supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); } catch (e) {}
  initCatNav(); initCheckout(); updateCartUI();
  var ov = document.getElementById('overlay');
  if (ov) { ov.addEventListener('click', function() { closeModal('cart-modal'); closeModal('config-modal'); closeModal('checkout-modal'); }); }
});

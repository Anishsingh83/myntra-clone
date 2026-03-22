
const CONVENIENCE_FEE = 99;
let bagItemObjects = [];
let quantities     = JSON.parse(localStorage.getItem('bagQuantities')) || {};
let appliedCoupon  = null;

const COUPONS = {
  'MYNTRA10': { type: 'percent', value: 10, label: '10% off' },
  'SAVE200':  { type: 'flat',    value: 200, label: '₹200 off' },
  'FIRST50':  { type: 'percent', value: 50, label: '50% off (max ₹500)' },
};

bagPageInit();

function bagPageInit() {
  bagItems      = JSON.parse(localStorage.getItem('bagItems'))      || [];
  wishlistItems = JSON.parse(localStorage.getItem('wishlistItems')) || [];
  loadBagObjects();
  displayBagIcon();
  displayWishlistIcon();
  renderBagItems();
  renderBagSummary();
  setupCoupon();
}

function loadBagObjects() {
  bagItemObjects = bagItems.map(id => items.find(i => i.id == id)).filter(Boolean);
 
  bagItemObjects.forEach(item => { if (!quantities[item.id]) quantities[item.id] = 1; });
}

function renderBagItems() {
  const container = document.querySelector('.bag-items-container');
  if (!container) return;
  if (bagItemObjects.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🛍️</div>
        <div class="empty-state-msg">Your Bag is Empty</div>
        <p class="empty-state-sub">Add items to get started.</p>
        <a href="../index.html" class="btn-primary">Continue Shopping</a>
      </div>`;
    return;
  }
  container.innerHTML = bagItemObjects.map(item => generateBagItemHTML(item)).join('');
}

function generateBagItemHTML(item) {
  const qty = quantities[item.id] || 1;
  const inWishlist = wishlistItems.includes(item.id);
  return `
  <div class="bag-item-card" id="bag-card-${item.id}">
    <div class="bag-item-img-col">
      <img src="../${item.image}" alt="${item.item_name}">
    </div>
    <div class="bag-item-detail-col">
      <div class="bag-item-header">
        <div>
          <div class="bag-brand">${item.company}</div>
          <div class="bag-title">${item.item_name}</div>
        </div>
        <button class="bag-remove-btn" onclick="removeFromBag('${item.id}')">✕</button>
      </div>
      <div class="bag-price-row">
        <span class="current-price">₹${(item.current_price * qty).toLocaleString()}</span>
        ${item.original_price !== item.current_price
          ? `<span class="original-price">₹${(item.original_price * qty).toLocaleString()}</span>
             <span class="discount-tag">${item.discount_percentage}% OFF</span>` : ''}
      </div>
      <div class="bag-meta-row">
        ${item.sizes && item.sizes.length ? `
        <div class="bag-meta-item">
          <span class="meta-label">Size</span>
          <select class="meta-select" onchange="updateSize('${item.id}', this.value)">
            ${item.sizes.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>` : ''}
        <div class="bag-meta-item">
          <span class="meta-label">Qty</span>
          <div class="qty-control">
            <button onclick="changeQty('${item.id}', -1)">−</button>
            <span id="qty-${item.id}">${qty}</span>
            <button onclick="changeQty('${item.id}', 1)">+</button>
          </div>
        </div>
      </div>
      <div class="bag-actions-row">
        ${item.delivery_date ? `<span class="delivery-tag">📦 Delivery by <strong>${item.delivery_date}</strong></span>` : ''}
        ${item.return_period ? `<span class="return-tag">↩ ${item.return_period}-day return</span>` : ''}
      </div>
      <div class="bag-secondary-actions">
        <button class="bag-sec-btn" onclick="toggleBagWishlist('${item.id}')">
          ${inWishlist ? '❤️ Wishlisted' : '🤍 Move to Wishlist'}
        </button>
      </div>
    </div>
  </div>`;
}

function changeQty(itemId, delta) {
  quantities[itemId] = Math.max(1, Math.min(10, (quantities[itemId] || 1) + delta));
  save('bagQuantities', quantities);
  const el = document.getElementById(`qty-${itemId}`);
  if (el) el.innerText = quantities[itemId];
  const item = bagItemObjects.find(i => i.id === itemId);
  if (item) {
    const card = document.getElementById(`bag-card-${itemId}`);
    const priceRow = card.querySelector('.bag-price-row');
    const qty = quantities[itemId];
    priceRow.innerHTML = `
      <span class="current-price">₹${(item.current_price * qty).toLocaleString()}</span>
      ${item.original_price !== item.current_price
        ? `<span class="original-price">₹${(item.original_price * qty).toLocaleString()}</span>
           <span class="discount-tag">${item.discount_percentage}% OFF</span>` : ''}`;
  }
  renderBagSummary();
}

function removeFromBag(itemId) {
  bagItems = bagItems.filter(id => id != itemId);
  save('bagItems', bagItems);
  delete quantities[itemId];
  save('bagQuantities', quantities);
  loadBagObjects();
  displayBagIcon();
  renderBagItems();
  renderBagSummary();
  showToast('Item removed from bag');
}


function toggleBagWishlist(itemId) {
  if (!wishlistItems.includes(itemId)) {
    wishlistItems.push(itemId);
    save('wishlistItems', wishlistItems);
    showToast('Added to Wishlist ❤️');
  } else {
    showToast('Already in Wishlist!');
  }
  displayWishlistIcon();
  renderBagItems();
}

function setupCoupon() {
  const btn = document.getElementById('apply-coupon-btn');
  if (btn) btn.addEventListener('click', applyCoupon);
  const input = document.getElementById('coupon-input');
  if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') applyCoupon(); });
}

function applyCoupon() {
  const code = document.getElementById('coupon-input').value.trim().toUpperCase();
  const msgEl = document.getElementById('coupon-msg');
  if (COUPONS[code]) {
    appliedCoupon = { ...COUPONS[code], code };
    msgEl.innerText = `✅ "${code}" applied — ${appliedCoupon.label}`;
    msgEl.className = 'coupon-msg success';
    renderBagSummary();
    showToast(`Coupon ${code} applied!`);
  } else {
    appliedCoupon = null;
    msgEl.innerText = `❌ Invalid coupon code`;
    msgEl.className = 'coupon-msg error';
    renderBagSummary();
  }
}

function removeCoupon() {
  appliedCoupon = null;
  document.getElementById('coupon-input').value = '';
  document.getElementById('coupon-msg').innerText = '';
  renderBagSummary();
  showToast('Coupon removed');
}

function renderBagSummary() {
  const el = document.querySelector('.bag-summary');
  if (!el) return;
  if (bagItemObjects.length === 0) { el.innerHTML = ''; return; }

  let totalMRP = 0, totalDiscount = 0;
  bagItemObjects.forEach(item => {
    const qty = quantities[item.id] || 1;
    totalMRP      += item.original_price * qty;
    totalDiscount += (item.original_price - item.current_price) * qty;
  });

  let couponDiscount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percent') {
      couponDiscount = Math.min(Math.round((totalMRP - totalDiscount) * appliedCoupon.value / 100),
                                appliedCoupon.value === 50 ? 500 : Infinity);
    } else {
      couponDiscount = appliedCoupon.value;
    }
  }

  const subtotal    = totalMRP - totalDiscount;
  const finalAmount = subtotal - couponDiscount + CONVENIENCE_FEE;
  const totalItems  = bagItemObjects.reduce((s, i) => s + (quantities[i.id] || 1), 0);
  const savings     = totalDiscount + couponDiscount;

  el.innerHTML = `
    <div class="summary-card">
      <div class="summary-title">PRICE DETAILS (${totalItems} Item${totalItems !== 1 ? 's' : ''})</div>

      <div class="summary-row"><span>Total MRP</span><span>₹${totalMRP.toLocaleString()}</span></div>
      <div class="summary-row discount-row">
        <span>Discount on MRP</span>
        <span class="green">−₹${totalDiscount.toLocaleString()}</span>
      </div>
      ${appliedCoupon ? `
      <div class="summary-row discount-row">
        <span>Coupon (${appliedCoupon.code}) <button class="remove-coupon" onclick="removeCoupon()">Remove</button></span>
        <span class="green">−₹${couponDiscount.toLocaleString()}</span>
      </div>` : ''}
      <div class="summary-row">
        <span>Convenience Fee</span>
        <span>₹${CONVENIENCE_FEE}</span>
      </div>
      <hr class="summary-hr">
      <div class="summary-row total-row">
        <span>Total Amount</span>
        <span>₹${finalAmount.toLocaleString()}</span>
      </div>
      ${savings > 0 ? `<div class="savings-banner">🎉 You are saving ₹${savings.toLocaleString()} on this order!</div>` : ''}
    </div>

    <!-- Coupon -->
    <div class="coupon-card">
      <div class="coupon-title">🏷️ Apply Coupon</div>
      <div class="coupon-row">
        <input id="coupon-input" type="text" placeholder="Enter coupon code" class="coupon-input">
        <button id="apply-coupon-btn" class="btn-apply-coupon">Apply</button>
      </div>
      <div id="coupon-msg" class="coupon-msg"></div>
      <div class="coupon-hints">Try: MYNTRA10 · SAVE200 · FIRST50</div>
    </div>

    <button class="btn-place-order" onclick="placeOrder()">PLACE ORDER</button>
  `;
  setupCoupon();
}

function placeOrder() {
  if (bagItemObjects.length === 0) return;
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const newOrder = {
    id: 'ORD' + Date.now(),
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    items: bagItemObjects.map(i => ({ ...i, qty: quantities[i.id] || 1 })),
    status: 'Confirmed',
  };
  orders.push(newOrder);
  save('orders', orders);
  bagItems = [];
  quantities = {};
  save('bagItems', bagItems);
  save('bagQuantities', quantities);
  loadBagObjects();
  displayBagIcon();
  renderBagItems();
  renderBagSummary();
  showToast('🎉 Order placed successfully!');
}


let wishlistObjects = [];

wishlistPageInit();

function wishlistPageInit() {
  bagItems      = JSON.parse(localStorage.getItem('bagItems'))      || [];
  wishlistItems = JSON.parse(localStorage.getItem('wishlistItems')) || [];
  loadWishlistObjects();
  displayBagIcon();
  displayWishlistIcon();
  renderWishlistItems();
}

function loadWishlistObjects() {
  wishlistObjects = wishlistItems.map(id => items.find(i => i.id == id)).filter(Boolean);
}

function renderWishlistItems() {
  const container = document.querySelector('.wishlist-items-container');
  if (!container) return;

  const countEl = document.getElementById('wishlist-count-label');
  if (countEl) countEl.innerText = wishlistObjects.length
    ? `${wishlistObjects.length} item${wishlistObjects.length !== 1 ? 's' : ''}`
    : '';

  if (wishlistObjects.length === 0) {
    container.innerHTML = `
      <div class="empty-state full-width">
        <div class="empty-state-icon">🤍</div>
        <div class="empty-state-msg">Your Wishlist is Empty</div>
        <p class="empty-state-sub">Save items you love and come back anytime.</p>
        <a href="../index.html" class="btn-primary">Explore Products</a>
      </div>`;
    return;
  }

  container.innerHTML = wishlistObjects.map(item => {
    const inBag = bagItems.includes(item.id);
    const stars = renderStars(item.rating.stars);
    return `
    <div class="wl-card" id="wl-card-${item.id}">
      <div class="wl-img-wrap">
        <img src="../${item.image}" alt="${item.item_name}" loading="lazy">
        ${item.badge ? `<span class="wl-badge">${item.badge}</span>` : ''}
        ${item.discount_percentage > 0 ? `<span class="wl-discount">${item.discount_percentage}% OFF</span>` : ''}
        <button class="wl-remove-btn" onclick="removeFromWishlist('${item.id}')" title="Remove">✕</button>
      </div>
      <div class="wl-info">
        <div class="wl-brand">${item.company}</div>
        <div class="wl-title">${item.item_name}</div>
        <div class="wl-rating">${stars}</div>
        <div class="wl-price">
          <span class="current-price">₹${item.current_price.toLocaleString()}</span>
          ${item.original_price !== item.current_price
            ? `<span class="original-price">₹${item.original_price.toLocaleString()}</span>` : ''}
        </div>
        <div class="wl-action-row">
          <button class="btn-move-bag ${inBag ? 'in-bag' : ''}"
            onclick="moveWishlistToBag('${item.id}')">
            ${inBag ? '✓ Added to Bag' : '🛍 Move to Bag'}
          </button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function removeFromWishlist(itemId) {
  wishlistItems = wishlistItems.filter(id => id !== itemId);
  save('wishlistItems', wishlistItems);
  loadWishlistObjects();
  displayWishlistIcon();
  renderWishlistItems();
  showToast('Removed from Wishlist');
}

function moveWishlistToBag(itemId) {
  if (!bagItems.includes(itemId)) {
    bagItems.push(itemId);
    save('bagItems', bagItems);
    displayBagIcon();
    showToast('Moved to Bag 🛍️');
  } else {
    showToast('Already in Bag!');
  }
  renderWishlistItems();
}

function renderStars(stars) {
  const full = Math.floor(stars);
  const half = stars % 1 >= 0.5 ? 1 : 0;
  let html = '';
  for (let i = 0; i < full; i++) html += '<span class="star full">★</span>';
  if (half) html += '<span class="star half">★</span>';
  for (let i = full + half; i < 5; i++) html += '<span class="star empty">★</span>';
  return `<span class="stars-wrap">${html}</span> <span class="star-num">${stars}</span>`;
}

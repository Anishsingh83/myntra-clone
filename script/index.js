
let bagItems      = JSON.parse(localStorage.getItem('bagItems'))      || [];
let wishlistItems = JSON.parse(localStorage.getItem('wishlistItems')) || [];

/* ── run on every page ── */
initShared();

function initShared() {
  displayBagIcon();
  displayWishlistIcon();
}


function addToBag(itemId) {
  if (!bagItems.includes(itemId)) {
    bagItems.push(itemId);
    save('bagItems', bagItems);
    displayBagIcon();
    showToast('Added to Bag 🛍️');
  } else {
    showToast('Already in Bag!');
  }
}

function displayBagIcon() {
  const el = document.querySelector('.bag-item-count');
  if (!el) return;
  if (bagItems.length > 0) { el.style.visibility = 'visible'; el.innerText = bagItems.length; }
  else                      { el.style.visibility = 'hidden'; }
}

function toggleWishlist(itemId) {
  if (wishlistItems.includes(itemId)) {
    wishlistItems = wishlistItems.filter(id => id !== itemId);
    showToast('Removed from Wishlist');
  } else {
    wishlistItems.push(itemId);
    showToast('Added to Wishlist ❤️');
  }
  save('wishlistItems', wishlistItems);
  displayWishlistIcon();
  refreshWishlistHearts();
}

function displayWishlistIcon() {
  const el = document.querySelector('.wishlist-item-count');
  if (!el) return;
  if (wishlistItems.length > 0) { el.style.visibility = 'visible'; el.innerText = wishlistItems.length; }
  else                           { el.style.visibility = 'hidden'; }
}

function refreshWishlistHearts() {
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    const id = btn.dataset.id;
    const active = wishlistItems.includes(id);
    btn.classList.toggle('wishlisted', active);
    btn.innerHTML = active ? '❤️' : '🤍';
  });
}


let currentCategory  = 'all';
let currentSort      = 'default';
let currentSearch    = '';

function homePageInit() {
  setupSearch();
  setupCategoryTabs();
  setupSortDropdown();
  renderItems();
}

function setupSearch() {
  const input = document.querySelector('.search_input');
  if (!input) return;
  input.addEventListener('input', e => {
    currentSearch = e.target.value.toLowerCase().trim();
    renderItems();
  });
}

function setupCategoryTabs() {
  document.querySelectorAll('.cat-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.dataset.cat;
      renderItems();
    });
  });
}

function setupSortDropdown() {
  const sel = document.getElementById('sort-select');
  if (!sel) return;
  sel.addEventListener('change', e => { currentSort = e.target.value; renderItems(); });
}

function getFilteredItems() {
  let list = [...items];
  if (currentCategory !== 'all') list = list.filter(i => i.category === currentCategory);
  if (currentSearch) list = list.filter(i =>
    i.item_name.toLowerCase().includes(currentSearch) ||
    i.company.toLowerCase().includes(currentSearch)
  );
  switch (currentSort) {
    case 'price-asc':  list.sort((a,b) => a.current_price - b.current_price); break;
    case 'price-desc': list.sort((a,b) => b.current_price - a.current_price); break;
    case 'discount':   list.sort((a,b) => b.discount_percentage - a.discount_percentage); break;
    case 'rating':     list.sort((a,b) => b.rating.stars - a.rating.stars); break;
  }
  return list;
}

function renderItems() {
  const container = document.querySelector('.items-container');
  if (!container) return;
  const list = getFilteredItems();
  const count = document.getElementById('results-count');
  if (count) count.innerText = `${list.length} Products`;

  if (list.length === 0) {
    container.innerHTML = `<div class="no-results"><div class="no-results-icon">🔍</div><p>No products found for "<strong>${currentSearch}</strong>"</p></div>`;
    return;
  }

  container.innerHTML = list.map(item => {
    const wishlisted = wishlistItems.includes(item.id);
    const inBag      = bagItems.includes(item.id);
    const stars      = renderStars(item.rating.stars);
    return `
    <div class="item-card" data-id="${item.id}">
      ${item.badge ? `<div class="item-badge">${item.badge}</div>` : ''}
      <div class="item-image-wrapper">
        <img class="item-image" src="${item.image}" alt="${item.item_name}" loading="lazy">
        <button class="wishlist-btn ${wishlisted ? 'wishlisted' : ''}" data-id="${item.id}"
          onclick="toggleWishlist('${item.id}')">${wishlisted ? '❤️' : '🤍'}</button>
        ${item.discount_percentage > 0 ? `<span class="item-discount-tag">${item.discount_percentage}% OFF</span>` : ''}
      </div>
      <div class="item-info">
        <div class="item-brand">${item.company}</div>
        <div class="item-title">${item.item_name}</div>
        <div class="item-rating">${stars} <span class="rating-count">(${item.rating.count})</span></div>
        <div class="item-price">
          <span class="current-price">₹${item.current_price.toLocaleString()}</span>
          ${item.original_price !== item.current_price
            ? `<span class="original-price">₹${item.original_price.toLocaleString()}</span>` : ''}
        </div>
        ${item.sizes.length ? `<div class="item-sizes">${item.sizes.slice(0,4).map(s=>`<span class="size-chip">${s}</span>`).join('')}${item.sizes.length>4?`<span class="size-more">+${item.sizes.length-4}</span>`:''}</div>` : ''}
        <button class="btn-add-bag ${inBag ? 'in-bag' : ''}"
          onclick="addToBag('${item.id}'); this.classList.add('in-bag'); this.innerText='✓ Added';">
          ${inBag ? '✓ Added' : '🛍 Add to Bag'}
        </button>
      </div>
    </div>`;
  }).join('');
}

function renderStars(stars) {
  const full = Math.floor(stars);
  const half = stars % 1 >= 0.5 ? 1 : 0;
  let html = '';
  for (let i = 0; i < full; i++) html += '<span class="star full">★</span>';
  if (half) html += '<span class="star half">★</span>';
  for (let i = full + half; i < 5; i++) html += '<span class="star empty">★</span>';
  return `<span class="stars-wrap">${html}</span><span class="star-num">${stars}</span>`;
}

function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.innerText = msg;
  t.classList.remove('show');
  void t.offsetWidth;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

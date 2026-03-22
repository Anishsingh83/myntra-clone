profilePageInit();

function profilePageInit() {
  bagItems      = JSON.parse(localStorage.getItem('bagItems'))      || [];
  wishlistItems = JSON.parse(localStorage.getItem('wishlistItems')) || [];
  displayBagIcon();
  displayWishlistIcon();
  loadProfile();
  setupTabs();
  setupForm();
  renderAddresses();
  renderOrders();
}


function loadProfile() {
  const p = JSON.parse(localStorage.getItem('profileData')) || {};
  if (p.name)   document.getElementById('inp-name').value  = p.name;
  if (p.email)  document.getElementById('inp-email').value = p.email;
  if (p.phone)  document.getElementById('inp-phone').value = p.phone;
  if (p.gender) {
    const r = document.querySelector(`input[name="gender"][value="${p.gender}"]`);
    if (r) r.checked = true;
  }
  const name = p.name || 'Guest User';
  document.getElementById('hero-name').innerText = name;
  document.getElementById('hero-initial').innerText = name.charAt(0).toUpperCase();

  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  document.getElementById('stat-orders').innerText   = orders.length;
  document.getElementById('stat-wishlist').innerText = wishlistItems.length;
  document.getElementById('stat-bag').innerText      = bagItems.length;
}


function setupTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
    });
  });
}


function setupForm() {
  document.getElementById('profile-form').addEventListener('submit', e => {
    e.preventDefault();
    const gender = document.querySelector('input[name="gender"]:checked');
    const p = {
      name:   document.getElementById('inp-name').value.trim(),
      email:  document.getElementById('inp-email').value.trim(),
      phone:  document.getElementById('inp-phone').value.trim(),
      gender: gender ? gender.value : '',
    };
    save('profileData', p);
    const name = p.name || 'Guest User';
    document.getElementById('hero-name').innerText    = name;
    document.getElementById('hero-initial').innerText = name.charAt(0).toUpperCase();
    showToast('Profile saved ✅');
  });
}


function renderAddresses() {
  const addresses = JSON.parse(localStorage.getItem('addresses')) || [];
  const container = document.getElementById('addresses-list');
  if (!container) return;

  if (addresses.length === 0) {
    container.innerHTML = `<p class="empty-text">No saved addresses yet.</p>`;
  } else {
    container.innerHTML = addresses.map((a, idx) => `
      <div class="address-card">
        <div class="address-name">${a.name} ${a.default ? '<span class="default-badge">DEFAULT</span>' : ''}</div>
        <div class="address-line">${a.line1}</div>
        <div class="address-line">${a.city}, ${a.state} - ${a.pin}</div>
        <div class="address-line">📞 ${a.phone}</div>
        <div class="address-actions">
          <button class="addr-btn" onclick="deleteAddress(${idx})">Delete</button>
        </div>
      </div>`).join('');
  }
}

function showAddressForm() {
  document.getElementById('add-address-form').style.display = 'block';
}

function saveAddress() {
  const a = {
    name:  document.getElementById('addr-name').value.trim(),
    line1: document.getElementById('addr-line1').value.trim(),
    city:  document.getElementById('addr-city').value.trim(),
    state: document.getElementById('addr-state').value.trim(),
    pin:   document.getElementById('addr-pin').value.trim(),
    phone: document.getElementById('addr-phone').value.trim(),
    default: false,
  };
  if (!a.name || !a.line1 || !a.city) { showToast('Please fill required fields'); return; }
  const addresses = JSON.parse(localStorage.getItem('addresses')) || [];
  addresses.push(a);
  save('addresses', addresses);
  document.getElementById('add-address-form').style.display = 'none';
  renderAddresses();
  showToast('Address saved!');
}

function deleteAddress(idx) {
  const addresses = JSON.parse(localStorage.getItem('addresses')) || [];
  addresses.splice(idx, 1);
  save('addresses', addresses);
  renderAddresses();
  showToast('Address removed');
}

function renderOrders() {
  const orders = JSON.parse(localStorage.getItem('orders')) || [];
  const container = document.getElementById('orders-list');
  if (!container) return;

  if (orders.length === 0) {
    container.innerHTML = `<p class="empty-text">No orders placed yet. <a href="../index.html">Start shopping!</a></p>`;
    return;
  }

  container.innerHTML = [...orders].reverse().map(order => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <div class="order-id">Order ID: <strong>${order.id}</strong></div>
          <div class="order-date">Placed on ${order.date}</div>
        </div>
        <span class="order-status confirmed">${order.status}</span>
      </div>
      <div class="order-items">
        ${order.items.map(i => `
          <div class="order-item-row">
            <img src="../${i.image}" alt="${i.item_name}" class="order-item-img">
            <div class="order-item-info">
              <div class="order-item-name">${i.company} — ${i.item_name}</div>
              <div class="order-item-meta">Qty: ${i.qty} · ₹${(i.current_price * i.qty).toLocaleString()}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>`).join('');
}

function clearAllData() {
  if (confirm('Clear all saved data? This cannot be undone.')) {
    localStorage.clear();
    showToast('All data cleared');
    setTimeout(() => location.reload(), 1200);
  }
}

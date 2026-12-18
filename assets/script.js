/* ── Hamburger / Drawer ── */
const hamburger = document.getElementById('nav-hamburger');
const drawer = document.getElementById('nav-drawer');

function closeDrawer() {
  drawer.classList.remove('open');
}
hamburger.addEventListener('click', () => {
  drawer.classList.toggle('open');
});
window.addEventListener('scroll', closeDrawer, { passive: true });

/* ── Sticky nav ── */
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ── Auth Modal ── */
(function () {
  const backdrop = document.getElementById('hbModalBackdrop');
  const closeBtn = document.getElementById('hbModalClose');
  const navBtn = document.getElementById('navSigninBtn');

  function openModal() {
    backdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    backdrop.classList.remove('open');
    document.body.style.overflow = '';
  }
  window.openModal = openModal;

  navBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', function (e) {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  window.hbShowPanel = function (p) {
    document.getElementById('hbPanelSignin').classList.toggle('active', p === 'signin');
    document.getElementById('hbPanelSignup').classList.toggle('active', p === 'signup');
    document.getElementById('hbCtxSignin').classList.toggle('active', p === 'signin');
    document.getElementById('hbCtxSignup').classList.toggle('active', p === 'signup');
    document.querySelector('.hb-modal-right').scrollTop = 0;
  };

  function hbToast(msg, isErr) {
    const t = document.getElementById('hbToast');
    t.textContent = msg;
    t.className = 'hb-toast' + (isErr ? ' err' : '');
    void t.offsetWidth;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3000);
  }

  const wait = ms => new Promise(r => setTimeout(r, ms));

  document.getElementById('hb-su-pass').addEventListener('input', function () {
    const v = this.value;
    const bars = ['hbPb1', 'hbPb2', 'hbPb3', 'hbPb4'].map(id => document.getElementById(id));
    const lbl = document.getElementById('hbPwLbl');
    bars.forEach(b => b.className = 'hb-pw-bar');
    if (!v) { lbl.textContent = ''; return; }
    let score = 0;
    if (v.length >= 8) score++;
    if (v.length >= 12) score++;
    if (/[A-Z]/.test(v) && /[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const cls = ['', 'weak', 'medium', 'strong', 'strong'];
    const lbs = ['', 'Weak', 'Medium', 'Strong', 'Very strong'];
    for (let i = 0; i < score; i++) bars[i].classList.add(cls[score]);
    lbl.textContent = lbs[score];
    lbl.style.color = score <= 1 ? '#e06060' : score === 2 ? '#e07a42' : '#6ec96e';
  });

  document.getElementById('hbSigninForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const email = document.getElementById('hb-si-email');
    const pass = document.getElementById('hb-si-pass');
    let ok = true;
    document.getElementById('hb-si-email-err').textContent = '';
    document.getElementById('hb-si-pass-err').textContent = '';
    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      document.getElementById('hb-si-email-err').textContent = 'Enter a valid email.';
      ok = false;
    }
    if (!pass.value || pass.value.length < 8) {
      document.getElementById('hb-si-pass-err').textContent = 'Min. 8 characters.';
      ok = false;
    }
    if (!ok) return;
    const btn = document.getElementById('hb-si-btn');
    btn.disabled = true;
    btn.innerHTML = 'Signing in\u2026 <i class="fa-solid fa-spinner fa-spin" style="margin-left:6px;font-size:11px"></i>';
    await wait(1400);
    btn.disabled = false;
    btn.innerHTML = 'Sign in <i class="fa-solid fa-arrow-right" style="margin-left:6px;font-size:11px"></i>';
    hbToast('\u2713 Signed in — welcome back!');
    setTimeout(closeModal, 1000);
  });

  document.getElementById('hbSignupForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const first = document.getElementById('hb-su-first');
    const email = document.getElementById('hb-su-email');
    const pass = document.getElementById('hb-su-pass');
    const pass2 = document.getElementById('hb-su-pass2');
    let ok = true;
    ['hb-su-first-err', 'hb-su-email-err', 'hb-su-pass-err', 'hb-su-pass2-err']
      .forEach(id => document.getElementById(id).textContent = '');
    if (!first.value.trim()) {
      document.getElementById('hb-su-first-err').textContent = 'First name required.';
      ok = false;
    }
    if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
      document.getElementById('hb-su-email-err').textContent = 'Enter a valid email.';
      ok = false;
    }
    if (pass.value.length < 8) {
      document.getElementById('hb-su-pass-err').textContent = 'Min. 8 characters.';
      ok = false;
    }
    if (pass.value !== pass2.value) {
      document.getElementById('hb-su-pass2-err').textContent = 'Passwords do not match.';
      ok = false;
    }
    if (!ok) return;
    const btn = document.getElementById('hb-su-btn');
    btn.disabled = true;
    btn.innerHTML = 'Creating\u2026 <i class="fa-solid fa-spinner fa-spin" style="margin-left:6px;font-size:11px"></i>';
    await wait(1600);
    btn.disabled = false;
    btn.innerHTML = 'Create account <i class="fa-solid fa-fire" style="margin-left:6px;font-size:11px"></i>';
    this.reset();
    ['hbPb1', 'hbPb2', 'hbPb3', 'hbPb4'].forEach(id => { document.getElementById(id).className = 'hb-pw-bar'; });
    document.getElementById('hbPwLbl').textContent = 'shop';
    hbToast('\u2713 Account created — you\'re in!');
    setTimeout(() => { hbShowPanel('signin'); }, 1200);
  });
})();

/* ═══════════════════════════════════════════
   HOT.BUILT — Cart System
═══════════════════════════════════════════ */
(function () {
  const KITS = [
    { id: 'citrus-grove',   name: 'Citrus Grove',   heat: 'Mild · 1K–5K SHU',     price: 34.95, img: '/void/New folder/assets/img/Citrus Grove.png',  tier: 'mild' },
    { id: 'mustard',        name: 'Mustard',        heat: 'Mild · 500–2K SHU',     price: 34.95, img: '/void/New folder/assets/img/yellow.png',         tier: 'mild' },
    { id: 'green-chilli',   name: 'Green Chilli',   heat: 'Hot · 7K–10K SHU',      price: 39.95, img: '/void/New folder/assets/img/green.png',          tier: 'hot' },
    { id: 'smoky-habanero', name: 'Smoky Habanero', heat: 'Hot · 30K–100K SHU',    price: 44.95, img: '/void/New folder/assets/img/smoky habanero.png', tier: 'hot' },
    { id: 'red-chilli',     name: 'Red Chilli',     heat: 'Extreme · 100K–1M SHU', price: 54.95, img: '/void/New folder/assets/img/red.png',            tier: 'extreme' },
    { id: 'ghost-reaper',   name: 'Ghost Reaper',   heat: 'Extreme · 1M+ SHU',     price: 59.95, img: '/void/New folder/assets/img/ghost reaper.png',   tier: 'extreme' },
  ];

  const FREE_SHIP_THRESHOLD = 50;
  let cart = [];

  function getKit(id) { return KITS.find(k => k.id === id); }
  function cartTotal() { return cart.reduce((s, r) => s + getKit(r.kitId).price * r.qty, 0); }
  function cartCount() { return cart.reduce((s, r) => s + r.qty, 0); }
  function cartFind(id) { return cart.find(r => r.kitId === id); }
  function fmt(n) { return '$' + n.toFixed(2); }

  function injectNavBtn() {
    const navRight = document.querySelector('.nav > div[style]');
    const cartBtn = document.createElement('button');
    cartBtn.className = 'nav-cart-btn';
    cartBtn.id = 'navCartBtn';
    cartBtn.setAttribute('aria-label', 'Open cart');
    cartBtn.innerHTML = `<i class="fa-solid fa-bag-shopping"></i><span class="nav-cart-count" id="navCartCount">0</span>`;
    if (navRight) navRight.insertBefore(cartBtn, navRight.firstChild);
    cartBtn.addEventListener('click', openCart);
  }

  function injectDrawerBtn() {
    const drawer = document.getElementById('nav-drawer');
    if (!drawer) return;
    const btn = document.createElement('button');
    btn.className = 'nav-cart-btn';
    btn.style.cssText = 'width:100%;justify-content:center';
    btn.innerHTML = `<i class="fa-solid fa-bag-shopping"></i> Cart <span class="nav-cart-count" id="drawerCartCount" style="position:relative;top:auto;right:auto;transform:none;display:inline-flex;margin-left:4px">0</span>`;
    const signinBtn = drawer.querySelector('.nav-signin-btn');
    if (signinBtn) drawer.insertBefore(btn, signinBtn);
    else drawer.appendChild(btn);
    btn.addEventListener('click', () => {
      if (typeof closeDrawer === 'function') closeDrawer();
      openCart();
    });
  }

  function injectKitButtons() {
    const cards = document.querySelectorAll('.kit-card');
    cards.forEach((card, i) => {
      const kit = KITS[i];
      if (!kit) return;
      card.dataset.kitId = kit.id;

      const inner = card.querySelector('.kit-card-inner');
      if (!inner) return;

      const btn = document.createElement('button');
      btn.className = 'kit-add-btn';
      btn.dataset.kitId = kit.id;
      btn.innerHTML = `
        <i class="fa-solid fa-bag-shopping btn-cart"></i>
        <i class="fa-solid fa-check btn-check"></i>
        <span class="btn-label">Add to cart</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        addToCart(kit.id, btn);
      });
      inner.appendChild(btn);
    });
  }

  function injectCartDrawer() {
    const overlay = document.createElement('div');
    overlay.className = 'cart-overlay';
    overlay.id = 'cartOverlay';
    overlay.addEventListener('click', closeCart);

    const drawer = document.createElement('div');
    drawer.className = 'cart-drawer';
    drawer.id = 'cartDrawer';
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Shopping cart');
    drawer.innerHTML = `
      <div class="cart-header">
        <div class="cart-title">Your Cart <span id="cartHeaderCount"></span></div>
        <button class="cart-close-btn" id="cartCloseBtn" aria-label="Close cart">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="cart-items" id="cartItems"></div>
      <div class="cart-footer" id="cartFooter"></div>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    document.getElementById('cartCloseBtn').addEventListener('click', closeCart);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });
  }

  function injectCheckoutModal() {
    const overlay = document.createElement('div');
    overlay.className = 'checkout-overlay';
    overlay.id = 'checkoutOverlay';
    overlay.addEventListener('click', e => { if (e.target === overlay) closeCheckout(); });

    overlay.innerHTML = `
      <div class="checkout-card" id="checkoutCard">
        <button class="checkout-close" id="checkoutClose" aria-label="Close checkout">
          <i class="fa-solid fa-xmark"></i>
        </button>

        <div id="checkoutForm">
          <div class="checkout-eyebrow">Almost there</div>
          <div class="checkout-title">Checkout</div>
          <div class="checkout-sub">Fill in your details and we'll ship your kit in 2 days.</div>

          <div class="checkout-section-label">Contact</div>
          <div class="checkout-field-row">
            <div class="checkout-field">
              <label for="co-first">First name</label>
              <input type="text" id="co-first" placeholder="Alex" autocomplete="given-name" />
            </div>
            <div class="checkout-field">
              <label for="co-last">Last name</label>
              <input type="text" id="co-last" placeholder="Rivera" autocomplete="family-name" />
            </div>
          </div>
          <div class="checkout-field">
            <label for="co-email">Email</label>
            <input type="email" id="co-email" placeholder="you@example.com" autocomplete="email" />
          </div>

          <div class="checkout-section-label">Shipping address</div>
          <div class="checkout-field">
            <label for="co-addr">Street address</label>
            <input type="text" id="co-addr" placeholder="123 Pepper Lane" autocomplete="street-address" />
          </div>
          <div class="checkout-field-row">
            <div class="checkout-field">
              <label for="co-city">City</label>
              <input type="text" id="co-city" placeholder="Austin" autocomplete="address-level2" />
            </div>
            <div class="checkout-field">
              <label for="co-zip">ZIP / Postcode</label>
              <input type="text" id="co-zip" placeholder="78701" autocomplete="postal-code" />
            </div>
          </div>

          <div class="checkout-section-label">Payment</div>
          <div class="checkout-field">
            <label for="co-card">Card number</label>
            <input type="text" id="co-card" placeholder="4242 4242 4242 4242" maxlength="19" autocomplete="cc-number" />
          </div>
          <div class="checkout-field-row">
            <div class="checkout-field">
              <label for="co-exp">Expiry</label>
              <input type="text" id="co-exp" placeholder="MM / YY" maxlength="7" autocomplete="cc-exp" />
            </div>
            <div class="checkout-field">
              <label for="co-cvc">CVC</label>
              <input type="text" id="co-cvc" placeholder="123" maxlength="4" autocomplete="cc-csc" />
            </div>
          </div>

          <div class="checkout-section-label">Order summary</div>
          <div class="checkout-order-summary" id="coOrderSummary"></div>

          <button class="checkout-place-btn" id="coPlaceBtn" type="button">
            Place order <i class="fa-solid fa-lock" style="font-size:11px"></i>
          </button>
        </div>

        <div class="order-success" id="orderSuccess">
          <div class="order-success-icon"><i class="fa-solid fa-check"></i></div>
          <h3>Order placed!</h3>
          <p>Your hot sauce kit is on its way. Check your email for tracking info.</p>
          <div class="order-success-order">Order <span id="successOrderNum">#HB-00000</span></div>
          <button class="checkout-place-btn" id="successDoneBtn" type="button" style="max-width:220px">
            Back to shop <i class="fa-solid fa-arrow-right" style="font-size:11px"></i>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('checkoutClose').addEventListener('click', closeCheckout);
    document.getElementById('coPlaceBtn').addEventListener('click', placeOrder);
    document.getElementById('successDoneBtn').addEventListener('click', () => { closeCheckout(); closeCart(); });

    document.getElementById('co-card').addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19);
    });
    document.getElementById('co-exp').addEventListener('input', function () {
      let v = this.value.replace(/\D/g, '');
      if (v.length >= 3) v = v.slice(0, 2) + ' / ' + v.slice(2, 4);
      this.value = v;
    });
  }

  function addToCart(kitId, btn) {
    const existing = cartFind(kitId);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ kitId, qty: 1 });
    }

    if (btn) {
      btn.classList.add('added');
      btn.querySelector('.btn-label').textContent = 'Added!';
      btn.disabled = true;
      setTimeout(() => {
        btn.classList.remove('added');
        btn.querySelector('.btn-label').textContent = 'Add to cart';
        btn.disabled = false;
      }, 1800);
    }

    updateCount();
    renderCart();
    if (!document.getElementById('cartDrawer').classList.contains('open')) {
      openCart();
    }
  }

  function removeFromCart(kitId) {
    cart = cart.filter(r => r.kitId !== kitId);
    updateCount();
    renderCart();
  }

  function setQty(kitId, delta) {
    const row = cartFind(kitId);
    if (!row) return;
    row.qty = Math.max(1, row.qty + delta);
    updateCount();
    renderCart();
  }

  function updateCount() {
    const n = cartCount();
    const els = [
      document.getElementById('navCartCount'),
      document.getElementById('drawerCartCount'),
    ].filter(Boolean);

    els.forEach(el => {
      el.textContent = n;
      el.classList.toggle('visible', n > 0);
      el.classList.remove('bump');
      void el.offsetWidth;
      if (n > 0) el.classList.add('bump');
    });
  }

  function renderCart() {
    const itemsEl = document.getElementById('cartItems');
    const footerEl = document.getElementById('cartFooter');
    const countEl = document.getElementById('cartHeaderCount');
    if (!itemsEl || !footerEl) return;

    const n = cartCount();
    if (countEl) countEl.textContent = n > 0 ? `(${n})` : '';

    if (cart.length === 0) {
      itemsEl.innerHTML = `
        <div class="cart-empty">
          <i class="fa-solid fa-bag-shopping"></i>
          <p><strong>Your cart is empty</strong>Browse the lineup and pick your heat level.</p>
        </div>
      `;
      footerEl.innerHTML = `
        <button class="cart-continue-btn" onclick="document.getElementById('kits').scrollIntoView({behavior:'smooth'});closeCartFn()">
          Browse kits <i class="fa-solid fa-arrow-right" style="margin-left:6px;font-size:10px"></i>
        </button>
        <div class="cart-trust">
          <div class="cart-trust-item"><i class="fa-solid fa-truck-fast"></i> Free ship $50+</div>
          <div class="cart-trust-item"><i class="fa-solid fa-circle-check"></i> 30-day guarantee</div>
          <div class="cart-trust-item"><i class="fa-solid fa-leaf"></i> All natural</div>
        </div>
      `;
      return;
    }

    itemsEl.innerHTML = cart.map(row => {
      const kit = getKit(row.kitId);
      return `
        <div class="cart-item">
          <img class="cart-item-img" src="${kit.img}" alt="${kit.name}" />
          <div class="cart-item-info">
            <div class="cart-item-heat">${kit.heat}</div>
            <div class="cart-item-name">${kit.name}</div>
            <div class="cart-item-price">${fmt(kit.price * row.qty)}</div>
          </div>
          <div class="cart-qty">
            <button class="cart-qty-btn" aria-label="Decrease" onclick="cartSetQty('${kit.id}',-1)">−</button>
            <div class="cart-qty-val">${row.qty}</div>
            <button class="cart-qty-btn" aria-label="Increase" onclick="cartSetQty('${kit.id}',1)">+</button>
          </div>
          <button class="cart-item-remove" aria-label="Remove ${kit.name}" onclick="cartRemove('${kit.id}')">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
      `;
    }).join('');

    const subtotal = cartTotal();
    const shipping = subtotal >= FREE_SHIP_THRESHOLD ? 0 : 5.99;
    const total = subtotal + shipping;
    const remaining = FREE_SHIP_THRESHOLD - subtotal;

    const freeShipMsg = shipping === 0
      ? `<div class="cart-free-ship reached"><i class="fa-solid fa-circle-check" style="margin-right:5px"></i>You've unlocked free shipping!</div>`
      : `<div class="cart-free-ship not-reached"><i class="fa-solid fa-truck-fast" style="margin-right:5px"></i>Add ${fmt(remaining)} more for free shipping</div>`;

    footerEl.innerHTML = `
      ${freeShipMsg}
      <div class="cart-summary">
        <div class="cart-summary-row">
          <span>Subtotal</span><span>${fmt(subtotal)}</span>
        </div>
        <div class="cart-summary-row">
          <span>Shipping</span>
          <span>${shipping === 0 ? '<span style="color:#6ec96e">Free</span>' : fmt(shipping)}</span>
        </div>
        <div class="cart-summary-row total">
          <span>Total</span>
          <span class="cart-total-val">${fmt(total)}</span>
        </div>
      </div>
      <button class="cart-checkout-btn" id="cartCheckoutBtn">
        Checkout <i class="fa-solid fa-arrow-right" style="font-size:11px"></i>
      </button>
      <button class="cart-continue-btn" onclick="closeCartFn()">Continue shopping</button>
      <div class="cart-trust">
        <div class="cart-trust-item"><i class="fa-solid fa-lock"></i> Secure</div>
        <div class="cart-trust-item"><i class="fa-solid fa-truck-fast"></i> Ships in 2 days</div>
        <div class="cart-trust-item"><i class="fa-solid fa-rotate-left"></i> 30-day returns</div>
      </div>
    `;
  }
  /* ── Open / Close Cart ── */
  function openCart() {
    document.getElementById('cartOverlay')?.classList.add('open');
    document.getElementById('cartDrawer')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    document.getElementById('cartOverlay')?.classList.remove('open');
    document.getElementById('cartDrawer')?.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ── Expose handlers used in inline onclick attributes ── */
  window.cartSetQty = setQty;
  window.cartRemove = removeFromCart;
  window.closeCartFn = closeCart;

  /* ── Initialize Cart UI (MUST BE CALLED) ── */
  injectNavBtn();
  injectDrawerBtn();
  injectKitButtons();
  injectCartDrawer();
  injectCheckoutModal();
  renderCart();

})();

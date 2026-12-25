(function () {
  'use strict';
  const { CATEGORIES, MAX_QUANTITY, find, setQuantity, cleanCart, summary } = window.Shop;
  const $ = (id) => document.getElementById(id);
  const KEY = 'amazon-clone-cart';
  const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

  let cart = {};
  try { cart = cleanCart(JSON.parse(localStorage.getItem(KEY))); } catch { /* storage is blocked or broken */ }

  function el(tag, props = {}, ...children) {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  }

  function button(text, label, onClick, disabled = false) {
    const b = el('button', { type: 'button', textContent: text, disabled });
    b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }

  function change(id, quantity, message) {
    cart = setQuantity(cart, id, quantity);
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* cart lasts until reload */ }
    say(message);
    drawCart();
  }

  let hideTimer;
  function say(message) {
    $('status').textContent = message;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { $('status').textContent = ''; }, 4000);
  }

  function drawCart() {
    const { lines, count, total } = summary(cart);
    $('cart-count').textContent = count;
    $('cart-total').textContent = rupees.format(total);
    $('cart-empty').hidden = count > 0;
    $('cart-filled').hidden = count === 0;
    $('done').textContent = '';
    $('cart-lines').replaceChildren(...lines.map(({ product: p, quantity: q, total: t }) =>
      el('li', {},
        el('span', { className: 'cart-name', textContent: `${p.icon} ${p.name}` }),
        el('span', { className: 'quantity' },
          button('−', `One less ${p.name}`, () => { change(p.id, q - 1, `${p.name}: ${q - 1} in cart`); refocus(p, 'less'); }),
          el('span', { textContent: q }),
          button('+', `One more ${p.name}`, () => { change(p.id, q + 1, `${p.name}: ${q + 1} in cart`); refocus(p, 'more'); }, q >= MAX_QUANTITY)),
        el('span', { className: 'line-total', textContent: rupees.format(t) }))));
  }

  // Redrawing removes the pressed button, so put keyboard focus back.
  function refocus(product, which) {
    const label = `One ${which} ${product.name}`;
    const same = [...$('cart-lines').querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === label && !b.disabled);
    (same || $('cart-title')).focus();
  }

  function drawProducts() {
    const category = $('category').value;
    const text = $('search').value.trim();
    const found = find(text, category);
    const place = category === 'all' ? 'all departments' : CATEGORIES.find((c) => c.id === category).name;
    $('found').textContent = `${found.length} ${found.length === 1 ? 'product' : 'products'} in ${place}${text ? ` for “${text}”` : ''}`;
    $('show-all').hidden = category === 'all' && !text;
    $('product-list').replaceChildren(...found.map((p) => {
      const add = button('Add to cart', `Add ${p.name} to cart`, () => {
        const before = cart[p.id] || 0;
        change(p.id, before + 1, before >= MAX_QUANTITY ? `You can add up to ${MAX_QUANTITY} of each product` : `${p.name} added to cart`);
      });
      const icon = el('span', { className: 'icon', textContent: p.icon });
      icon.setAttribute('aria-hidden', 'true');
      return el('li', { className: 'product' }, icon, el('h3', { textContent: p.name }),
        el('p', { className: 'price', textContent: rupees.format(p.price) }), add);
    }));
  }

  function goTo(id) {
    $(id).scrollIntoView();
    $(id).focus({ preventScroll: true });
  }

  function pick(category) {
    $('category').value = category;
    $('search').value = '';
    drawProducts();
    goTo('products-title');
  }

  for (const c of CATEGORIES) {
    $('category').append(el('option', { value: c.id, textContent: c.name }));
    const more = button('See products', `See products in ${c.name}`, () => pick(c.id));
    $('cards').append(el('li', { className: 'card' }, el('h3', { textContent: c.name }),
      el('img', { src: `static/${c.id}.jpg`, alt: '', loading: 'lazy' }), more));
  }

  $('search-form').addEventListener('submit', (event) => {
    event.preventDefault();
    drawProducts();
    goTo('products-title');
  });
  $('search').addEventListener('input', drawProducts);
  $('category').addEventListener('change', drawProducts);
  $('show-all').addEventListener('click', () => pick('all'));
  $('cart-link').addEventListener('click', (event) => {
    event.preventDefault();
    goTo('cart-title');
  });
  $('empty').addEventListener('click', () => {
    for (const id of Object.keys(cart)) change(id, 0, 'Cart emptied');
    $('cart-title').focus();
  });
  $('finish').addEventListener('click', () => {
    $('done').textContent = 'This is where a real shop would ask for payment. This one stops here: nothing is sold and no details are collected.';
  });
  $('top').addEventListener('click', () => {
    window.scrollTo(0, 0);
    $('home').focus({ preventScroll: true });
  });

  drawProducts();
  drawCart();
})();

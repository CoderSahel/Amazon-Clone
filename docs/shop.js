// Shop data and rules only, no page code, so they can be tested with Node.
(function (root) {
  'use strict';

  const CATEGORIES = [
    { id: 'clothing', name: 'Clothing' },
    { id: 'care', name: 'Health & Personal Care' },
    { id: 'furniture', name: 'Furniture' },
    { id: 'phones', name: 'Smartphones' },
    { id: 'beauty', name: 'Beauty Picks' },
    { id: 'pets', name: 'Pet Care' },
    { id: 'toys', name: 'Toys' },
    { id: 'fashion', name: 'Fashion' },
  ];

  // Made-up products and prices, in rupees.
  const PRODUCTS = [
    ['trousers', 'clothing', 'Cotton trousers', 899, '👖'],
    ['tshirt', 'clothing', 'Plain T-shirt', 399, '👕'],
    ['toothbrush', 'care', 'Toothbrush pack', 149, '🪥'],
    ['soap', 'care', 'Soap bar set', 220, '🧼'],
    ['chair', 'furniture', 'Desk chair', 5499, '🪑'],
    ['lamp', 'furniture', 'Table lamp', 1250, '💡'],
    ['phone', 'phones', 'Practice Phone 1', 14999, '📱'],
    ['charger', 'phones', 'Phone charger', 699, '🔌'],
    ['lipstick', 'beauty', 'Red lipstick', 349, '💄'],
    ['polish', 'beauty', 'Nail polish', 129, '💅'],
    ['bone', 'pets', 'Dog chew bone', 199, '🦴'],
    ['yarn', 'pets', 'Cat yarn ball', 99, '🧶'],
    ['car', 'toys', 'Toy car', 299, '🚗'],
    ['teddy', 'toys', 'Teddy bear', 649, '🧸'],
    ['dress', 'fashion', 'Summer dress', 1199, '👗'],
    ['hat', 'fashion', 'Straw hat', 449, '👒'],
  ].map(([id, category, name, price, icon]) => ({ id, category, name, price, icon }));

  const MAX_QUANTITY = 10;
  const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

  function find(text, category) {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return PRODUCTS.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      const label = `${p.name} ${CATEGORIES.find((c) => c.id === p.category).name}`.toLowerCase();
      return words.every((w) => label.includes(w));
    });
  }

  // The cart is a plain object: { productId: quantity }
  function setQuantity(cart, id, quantity) {
    const next = { ...cart };
    if (!byId.has(id)) return next;
    const q = Math.min(MAX_QUANTITY, Math.max(0, Math.trunc(quantity) || 0));
    if (q === 0) delete next[id];
    else next[id] = q;
    return next;
  }

  // Saved carts can be old or edited, so keep only what still makes sense.
  function cleanCart(saved) {
    let cart = {};
    if (saved && typeof saved === 'object') {
      for (const [id, q] of Object.entries(saved)) cart = setQuantity(cart, id, Number(q));
    }
    return cart;
  }

  function summary(cart) {
    const lines = Object.entries(cart).map(([id, quantity]) => {
      const product = byId.get(id);
      return { product, quantity, total: product.price * quantity };
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      total: lines.reduce((n, l) => n + l.total, 0),
    };
  }

  const api = { CATEGORIES, PRODUCTS, MAX_QUANTITY, find, setQuantity, cleanCart, summary };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Shop = api;
})(globalThis);

// Run: node --test tests/shop.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const S = require('../docs/shop.js');
const docs = path.join(__dirname, '..', 'docs');

test('every department has a picture and products', () => {
  for (const c of S.CATEGORIES) {
    assert.ok(fs.existsSync(path.join(docs, 'static', `${c.id}.jpg`)), c.id);
    assert.ok(S.find('', c.id).length > 0, c.id);
  }
  assert.equal(new Set(S.PRODUCTS.map((p) => p.id)).size, S.PRODUCTS.length);
});

test('search uses every word and respects the department', () => {
  assert.deepEqual(S.find('TOY car', 'all').map((p) => p.id), ['car']);
  assert.equal(S.find('car', 'beauty').length, 0);
  assert.equal(S.find('   ', 'all').length, S.PRODUCTS.length);
});

test('cart totals and limits', () => {
  let cart = S.setQuantity({}, 'car', 2);
  cart = S.setQuantity(cart, 'hat', 1);
  assert.equal(S.summary(cart).count, 3);
  assert.equal(S.summary(cart).total, 299 * 2 + 449);
  assert.equal(S.setQuantity(cart, 'car', 99).car, S.MAX_QUANTITY);
  assert.deepEqual(S.setQuantity(cart, 'car', 0), { hat: 1 });
});

test('a broken saved cart is cleaned', () => {
  assert.deepEqual(S.cleanCart({ car: '3', hat: -2, teddy: 'x', gone: 4, __proto__: null }), { car: 3 });
  for (const bad of [null, 'text', 5, []]) assert.deepEqual(S.cleanCart(bad), {});
});

test('the page states what it is and asks for no private details', () => {
  const html = fs.readFileSync(path.join(docs, 'index.html'), 'utf8');
  assert.match(html, /not affiliated with Amazon/);
  assert.doesNotMatch(html, /type="(password|email|tel)"/);
  assert.doesNotMatch(html, /\baction=/);
});

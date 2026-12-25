# Amazon-Clone

A practice project that copies the layout of a large online shop, made with plain HTML, CSS and JavaScript.

**Not a real shop, and not affiliated with Amazon.** Nothing is for sale, the products and prices are made up, and no logins, addresses or payment details are collected.

- **Project website (the shop itself):** https://codersahel.github.io/Amazon-Clone/

## What you can do

- Search the products, or open one of the eight departments
- Add products to a cart and change how many. The cart is saved in your browser only.
- Use it on a phone or a wide screen, in light or dark mode

## Run it

Open `docs/index.html` in a browser. There is nothing to install.

- `docs/shop.js` has the products, search and cart rules
- `docs/script.js` connects them to the page
- `docs/static/` has the department pictures

Run the tests with Node 18 or newer:

```bash
node --test tests/shop.test.js
```

## Limits

There is no server, account, order or payment. It is a design exercise, not a full copy.

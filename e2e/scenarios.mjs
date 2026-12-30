// Behavioural specification shared by all variants. Every scenario starts from
// a fresh page; navigation goes through links so that in-memory state survives.
export const id = (page, name) => page.getByTestId(name);
export const text = async (page, name, expected) => { await id(page, name).filter({ hasText: expected }).first().waitFor(); };
export const count = async (page, name, n) => {
  await page.waitForFunction(([t, k]) => document.querySelectorAll(`[data-testid="${t}"]`).length === k, [name, n]);
};
const badge = (page, n) => page.waitForFunction((k) => document.querySelector('[data-testid="cart-count"]')?.textContent === String(k), n);
export const open = async (page) => { await page.goto('/'); await count(page, 'product-card', 6); };
const card = (page, name) => id(page, 'product-card').filter({ hasText: name });
export const add = (page, name) => card(page, name).getByTestId('add-to-cart').click();
// ngModel writes its initial value asynchronously, so typing must start after the form settles.
export const fill = async (page, name, value) => {
  await id(page, name).waitFor();
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 50))));
  await id(page, name).fill(value);
};
export const login = async (page, email = 'customer@shop.kz', password = 'secret') => {
  await id(page, 'nav-login').click();
  await fill(page, 'email', email);
  await fill(page, 'password', password);
  await id(page, 'submit-login').click();
};
export const signedIn = async (page, email) => { await open(page); await login(page, email); await id(page, 'nav-profile').waitFor(); await count(page, 'product-card', 6); };

export const scenarios = {
  'catalog: lists all products': open,
  'catalog: filters by text': async (p) => { await open(p); await fill(p, 'search', 'mouse'); await count(p, 'product-card', 1); },
  'catalog: filters by category': async (p) => { await open(p); await id(p, 'category').selectOption('Displays'); await count(p, 'product-card', 2); },
  'catalog: opens product details': async (p) => { await open(p); await p.getByRole('link', { name: 'USB-C dock' }).click(); await text(p, 'product-name', 'USB-C dock'); await text(p, 'stock', '5'); },
  'cart: badge follows additions from the list': async (p) => { await open(p); await add(p, 'Wireless mouse'); await add(p, 'Wireless mouse'); await badge(p, 2); },
  'cart: addition from details shows a notification': async (p) => { await open(p); await p.getByRole('link', { name: 'USB-C dock' }).click(); await text(p, 'product-name', 'USB-C dock'); await id(p, 'add-to-cart').click(); await badge(p, 1); await text(p, 'toast', 'USB-C dock added to cart'); },
  'cart: shows lines and total': async (p) => { await open(p); await add(p, 'Wireless mouse'); await add(p, 'USB-C dock'); await id(p, 'nav-cart').click(); await count(p, 'cart-item', 2); await text(p, 'cart-total', '80,000 KZT'); },
  'cart: removes a line': async (p) => { await open(p); await add(p, 'Wireless mouse'); await id(p, 'nav-cart').click(); await id(p, 'remove-item').click(); await id(p, 'cart-empty').waitFor(); await badge(p, 0); },
  'auth: login updates the header': async (p) => { await open(p); await login(p); await text(p, 'nav-profile', 'Aigerim'); await text(p, 'toast', 'Welcome, Aigerim'); },
  'auth: rejects wrong password': async (p) => { await open(p); await login(p, 'customer@shop.kz', 'wrong'); await text(p, 'login-error', 'Invalid credentials'); },
  'auth: registration opens the profile': async (p) => { await open(p); await id(p, 'nav-login').click(); await p.getByRole('link', { name: 'Register' }).click(); await fill(p, 'name', 'Madina'); await fill(p, 'email', 'm@shop.kz'); await fill(p, 'password', 'secret'); await id(p, 'submit-register').click(); await id(p, 'profile-name').waitFor(); await text(p, 'nav-profile', 'Madina'); },
  'auth: guard redirects anonymous users': async (p) => { await p.goto('/orders'); await id(p, 'submit-login').waitFor(); },
  'auth: logout clears the session and the cart': async (p) => { await signedIn(p); await add(p, 'USB-C dock'); await badge(p, 1); await id(p, 'logout').click(); await id(p, 'nav-login').waitFor(); await badge(p, 0); },
  'users: profile shows orders and recommendations': async (p) => { await signedIn(p); await id(p, 'nav-profile').click(); await text(p, 'order-summary', '#100: 18,000 KZT'); await count(p, 'product-card', 3); },
  'users: renaming updates the header': async (p) => { await signedIn(p); await id(p, 'nav-profile').click(); await p.waitForFunction(() => document.querySelector('[data-testid="profile-name"]')?.value === 'Aigerim'); await fill(p, 'profile-name', 'Aigerim S.'); await id(p, 'save-profile').click(); await text(p, 'nav-profile', 'Aigerim S.'); await text(p, 'toast', 'Profile saved'); },
  'users: recommendation can be added to the cart': async (p) => { await signedIn(p); await id(p, 'nav-profile').click(); await count(p, 'product-card', 3); await add(p, 'USB-C dock'); await badge(p, 1); },
  'users: administrator sees spending per user': async (p) => { await signedIn(p, 'admin@shop.kz'); await id(p, 'nav-users').click(); await count(p, 'user-row', 2); await text(p, 'total-spent', '18,000 KZT'); },
  'orders: checkout places an order': async (p) => { await signedIn(p); await add(p, 'USB-C dock'); await id(p, 'nav-cart').click(); await id(p, 'go-checkout').click(); await p.waitForFunction(() => document.querySelector('[data-testid="checkout-address"]')?.value === 'Almaty, Tole bi 59'); await id(p, 'place-order').click(); await text(p, 'order-title', 'Order #101'); await text(p, 'order-customer', 'Aigerim'); await text(p, 'order-total', '62,000 KZT'); await badge(p, 0); await text(p, 'toast', 'Order #101 placed'); },
  'orders: order reduces stock in the catalog': async (p) => { await signedIn(p); await add(p, 'USB-C dock'); await id(p, 'nav-cart').click(); await id(p, 'go-checkout').click(); await id(p, 'place-order').click(); await text(p, 'order-title', 'Order #101'); await id(p, 'nav-catalog').click(); await p.getByRole('link', { name: 'USB-C dock' }).click(); await text(p, 'stock', '4'); },
  'orders: insufficient stock is reported': async (p) => { await signedIn(p); for (let i = 0; i < 3; i++) await add(p, 'Portable display'); await id(p, 'nav-cart').click(); await id(p, 'go-checkout').click(); await id(p, 'place-order').click(); await text(p, 'checkout-error', 'Portable display is out of stock'); },
  'orders: history lists orders': async (p) => { await signedIn(p); await id(p, 'nav-orders').click(); await count(p, 'order-row', 1); await text(p, 'order-row', '#100'); },
  'orders: earlier purchase is shown in the catalog': async (p) => { await signedIn(p); await p.getByRole('link', { name: 'Wireless mouse' }).click(); await id(p, 'purchased').waitFor(); },
  'orders: new address is offered at checkout': async (p) => { await signedIn(p); await id(p, 'nav-profile').click(); await p.waitForFunction(() => !!document.querySelector('[data-testid="profile-address"]')?.value); await fill(p, 'profile-address', 'Almaty, Abay 1'); await id(p, 'save-profile').click(); await text(p, 'toast', 'Profile saved'); await add(p, 'USB-C dock'); await id(p, 'nav-cart').click(); await id(p, 'go-checkout').click(); await p.waitForFunction(() => document.querySelector('[data-testid="checkout-address"]')?.value === 'Almaty, Abay 1'); },
};

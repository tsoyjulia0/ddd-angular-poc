// Independent-release experiment. A business rule of one domain is changed, only
// the remote of that domain is rebuilt (with a higher version of shared code, as
// a real release would have), and the browser checks whether users see the new
// behaviour. If not, all five units are rebuilt to prove that the change works.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { add, count, fill, id, login, open, signedIn, text } from './scenarios.mjs';
import { serve } from './server.mjs';

const L = 'apps/layered/src/app/core/services/';
const D = 'apps/ddd/src/app/domains/';
const placeOrder = async (p) => { await signedIn(p); await add(p, 'USB-C dock'); await id(p, 'nav-cart').click(); await id(p, 'go-checkout').click(); await p.waitForFunction(() => document.querySelector('[data-testid="checkout-address"]')?.value); await id(p, 'place-order').click(); };
const cheap = 'map((products) => products.filter((p) => p.price < 100000))';
const two = '.pipe(map((products) => products.slice(0, 2)))';
const upper = '.pipe(map((u) => ({ ...u, name: u.name.toUpperCase() })))';
const importMap = ["import { Observable, tap } from 'rxjs';", "import { Observable, map, tap } from 'rxjs';"];
const importMapOnly = ["import { Observable } from 'rxjs';", "import { Observable, map } from 'rxjs';"];

// `seenOn` names the domain that owns the page where the change must appear.
const changes = [
  { domain: 'auth', change: 'greeting after login', seenOn: 'auth',
    splitcore: [L + 'auth.service.ts', ['Welcome, ', 'Hello, ']], ddd: [D + 'auth/application/auth.facade.ts', ['Welcome, ', 'Hello, ']],
    check: async (p) => { await open(p); await login(p); await text(p, 'toast', 'Hello, Aigerim'); } },
  { domain: 'auth', change: 'page opened after logout', seenOn: 'shell',
    splitcore: [L + 'auth.service.ts', ["navigateByUrl('/login')", "navigateByUrl('/register')"]], ddd: [D + 'auth/application/auth.facade.ts', ["navigateByUrl('/login')", "navigateByUrl('/register')"]],
    check: async (p) => { await signedIn(p); await id(p, 'logout').click(); await p.waitForURL('**/register'); } },
  { domain: 'users', change: 'name normalised on save', seenOn: 'users',
    splitcore: [L + 'user.service.ts', ['`/api/users/${id}`, changes)', '`/api/users/${id}`, { ...changes, name: changes.name?.toUpperCase() })']], ddd: [D + 'users/infrastructure/users.api.ts', ['`/api/users/${id}`, changes)', '`/api/users/${id}`, { ...changes, name: changes.name.toUpperCase() })']],
    check: async (p) => { await signedIn(p); await id(p, 'nav-profile').click(); await p.waitForFunction(() => document.querySelector('[data-testid="profile-name"]')?.value === 'Aigerim'); await fill(p, 'profile-name', 'Dana'); await id(p, 'save-profile').click(); await text(p, 'nav-profile', /^\s*DANA\s*$/); } },
  { domain: 'users', change: 'customer name format', seenOn: 'orders',
    splitcore: [L + 'user.service.ts', ['this.http.get<User>(`/api/users/${id}`)', 'this.http.get<User>(`/api/users/${id}`)' + upper], importMap], ddd: [D + 'users/infrastructure/users.api.ts', ['this.http.get<Customer>(`/api/users/${id}`)', 'this.http.get<Customer>(`/api/users/${id}`)' + upper], importMapOnly],
    check: async (p) => { await placeOrder(p); await text(p, 'order-customer', /AIGERIM/); } },
  { domain: 'catalog', change: 'price limit in the list', seenOn: 'catalog',
    splitcore: [L + 'product.service.ts', ['.pipe(tap((products)', `.pipe(${cheap}, tap((products)`], importMap], ddd: [D + 'catalog/infrastructure/catalog.api.ts', ["get<Product[]>('/api/products')", `get<Product[]>('/api/products').pipe(${cheap})`], importMapOnly],
    check: async (p) => { await p.goto('/'); await count(p, 'product-card', 5); } },
  { domain: 'catalog', change: 'number of recommendations', seenOn: 'users',
    splitcore: [L + 'product.service.ts', ["{ params: { userId } })", '{ params: { userId } })' + two], importMap], ddd: [D + 'catalog/infrastructure/catalog.api.ts', ["{ params: { userId } })", '{ params: { userId } })' + two], importMapOnly],
    check: async (p) => { await signedIn(p); await id(p, 'nav-profile').click(); await count(p, 'product-card', 2); } },
  { domain: 'orders', change: 'order confirmation text', seenOn: 'orders',
    splitcore: [L + 'order.service.ts', ['} placed`', '} confirmed`']], ddd: [D + 'orders/application/orders.facade.ts', ['} placed`', '} confirmed`']],
    check: async (p) => { await placeOrder(p); await text(p, 'toast', 'confirmed'); } },
  { domain: 'orders', change: 'service fee in total spent', seenOn: 'users',
    splitcore: [L + 'order.service.ts', ['sum + order.total, 0', 'sum + order.total, 1000']], ddd: [D + 'orders/domain/order.model.ts', ['sum + o.total, 0', 'sum + o.total, 1000']],
    check: async (p) => { await signedIn(p, 'admin@shop.kz'); await id(p, 'nav-users').click(); await text(p, 'total-spent', '19,000 KZT'); } },
];

const units = ['shell', 'auth', 'users', 'catalog', 'orders'];
const build = (variant, roles, version) => {
  for (const role of roles) {
    const r = spawnSync('ng', ['build', `${variant}-${role}`], { encoding: 'utf8', env: { ...process.env, RELEASE_VERSION: version } });
    if (r.status !== 0) throw new Error(r.stdout + r.stderr);
  }
};
const browser = await chromium.launch({ channel: 'chrome' });
let port = 4400;
const visible = async (variant, check) => {
  const server = await serve(`dist/${variant}-mfe`, ++port);
  const context = await browser.newContext({ baseURL: `http://127.0.0.1:${port}` });
  context.setDefaultTimeout(5000);
  try { await check(await context.newPage()); return true; } catch { return false; } finally { await context.close(); server.close(); }
};

const result = {};
for (const variant of ['splitcore', 'ddd']) {
  const dist = `dist/${variant}-mfe`;
  const backup = path.join(mkdtempSync(path.join(tmpdir(), 'release-')), 'dist');
  cpSync(dist, backup, { recursive: true });
  const restore = () => { rmSync(dist, { recursive: true, force: true }); cpSync(backup, dist, { recursive: true }); };
  result[variant] = [];
  for (const { domain, change, seenOn, check, ...edits } of changes) {
    const [file, ...replacements] = edits[variant];
    const source = readFileSync(file, 'utf8');
    try {
      if (await visible(variant, check)) throw new Error(`"${change}" is visible before the release`);
      const edited = replacements.reduce((s, [a, b]) => { if (s.split(a).length !== 2) throw new Error(`${file}: "${a}" must occur once`); return s.replace(a, () => b); }, source);
      writeFileSync(file, edited);
      build(variant, [domain], '0.0.1');
      const alone = await visible(variant, check);
      let everything = null;
      if (!alone) { build(variant, units, '0.0.1'); everything = await visible(variant, check); }
      result[variant].push({ domain, change, seenOn, visibleAfterOwnRemote: alone, visibleAfterAllUnits: everything });
      console.log(variant, domain, change, `(${seenOn})`, alone ? 'own remote is enough' : `not visible; all units: ${everything}`);
    } finally { writeFileSync(file, source); restore(); }
  }
  rmSync(path.dirname(backup), { recursive: true, force: true });
}
await browser.close();
writeFileSync('results/independent-release.json', JSON.stringify(result, null, 2));

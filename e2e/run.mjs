// Runs the shared scenarios against each built variant and records first-load cost.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright-core';
import { scenarios } from './scenarios.mjs';
import { serve } from './server.mjs';

const root = path.resolve(import.meta.dirname, '..');
const all = { layered: 'dist/layered', ddd: 'dist/ddd', 'ddd-mfe': 'dist/ddd-mfe', 'split-mfe': 'dist/split-mfe', 'splitcore-mfe': 'dist/splitcore-mfe' };
const selected = process.argv.slice(2);
const variants = Object.entries(all).filter(([name]) => !selected.length || selected.includes(name));
const browser = await chromium.launch({ channel: 'chrome' });
const result = {};
let port = 4310;
for (const [name, dir] of variants) {
  const server = await serve(path.join(root, dir), ++port);
  const passed = [];
  const failed = [];
  const writes = {};
  for (const [title, scenario] of Object.entries(scenarios)) {
    const context = await browser.newContext({ baseURL: `http://127.0.0.1:${port}` });
    context.setDefaultTimeout(4000);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message.split('\n')[0]));
    try { await scenario(page); passed.push(title); } catch (e) { failed.push({ title, reason: errors[0] ?? e.message.split('\n')[0] }); }
    writes[title] = (await page.evaluate(() => globalThis.__apiLog ?? [])).filter((r) => !r.startsWith('GET'));
    await context.close();
  }
  const page = await browser.newPage();
  const bodies = [];
  page.on('response', (r) => { if (r.url().endsWith('.js')) bodies.push(r.body()); });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
  const scripts = await Promise.all(bodies);
  await page.close();
  server.close();
  result[name] = { passed: passed.length, total: Object.keys(scenarios).length, failed, firstLoad: { requests: scripts.length, bytes: scripts.reduce((s, b) => s + b.length, 0), gzip: scripts.reduce((s, b) => s + gzipSync(b).length, 0) }, writes };
  console.log(`${name}: ${passed.length}/${Object.keys(scenarios).length}`, result[name].firstLoad);
  for (const f of failed) console.log('  FAIL', f.title, '|', f.reason);
}
await browser.close();
if (!selected.length) writeFileSync(path.join(root, 'results/behaviour.json'), JSON.stringify(result, null, 2));

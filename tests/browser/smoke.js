// Drives the real page at iPhone size. Every website is stubbed, so it needs no internet.
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const ROOT = path.resolve(import.meta.dirname, '../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer(async (q, r) => {
  const p = path.join(ROOT, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0]));
  try { r.setHeader('content-type', TYPES[path.extname(p)] ?? 'text/plain'); r.end(await readFile(p)); } catch { r.statusCode = 404; r.end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const shots = process.env.SHOTS;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  await ctx.route((u) => !u.href.startsWith(base), (r) => r.fulfill({ contentType: 'text/html', body: 'stub' }));
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const opens = async (act) => { const [p] = await Promise.all([ctx.waitForEvent('page'), act()]); await p.waitForURL(/^https?:/); const u = p.url(); await p.close(); return u; };
  await page.goto(base); await page.evaluate(() => document.fonts.ready);
  if (shots) await page.screenshot({ path: `${shots}/light.png` });
  assert.equal(await opens(() => page.click('.sun')), 'https://hivora.uk/app/');
  await page.fill('#q', 'bbc.co.uk'); assert.equal(await opens(() => page.press('#q', 'Enter')), 'https://bbc.co.uk/');
  await page.fill('#q', '<b>tea</b>'); assert.match(await opens(() => page.press('#q', 'Enter')), /duckduckgo\.com/);
  assert.equal(await page.locator('#recent b').count(), 0);
  await page.click('.add'); await page.fill('#f-url', 'nope'); await page.click('dialog .main'); assert.match(await page.textContent('.error'), /web address/);
  await page.fill('#f-url', 'gov.uk'); await page.fill('#f-name', 'GOV.UK'); await page.click('dialog .main');
  await page.reload(); assert.equal(await page.getByRole('button', { name: 'GOV.UK', exact: true }).count(), 1);
  await page.click('#edit'); await page.getByLabel('Remove GOV.UK').click(); await page.click('#edit');
  assert.equal(await page.getByRole('button', { name: 'GOV.UK', exact: true }).count(), 0);
  await page.click('#all-history'); await page.getByLabel('Bookmark Hivora').click();
  assert.ok(await page.evaluate(() => { const t = document.getElementById('toast'), r = t.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === t; }), 'message is visible above the sheet');
  if (shots) await page.screenshot({ path: `${shots}/library.png` });
  await page.fill('dialog input[type=search]', 'bbc'); assert.equal(await page.locator('dialog .row').count(), 1);
  await page.click('dialog .main'); await page.click('dialog .main'); assert.match(await page.textContent('dialog .empty'), /No history/);
  await page.getByRole('button', { name: 'Bookmarks' }).click(); assert.equal(await page.locator('dialog .row').count(), 1);
  await page.click('.x'); await page.getByRole('button', { name: 'Settings' }).click();
  await page.selectOption('#s-theme', 'dark'); await page.selectOption('#s-engine', 'ecosia');
  if (shots) await page.screenshot({ path: `${shots}/settings.png` });
  await page.getByRole('button', { name: 'Change homepage' }).click(); await page.fill('#f-url', 'example.com'); await page.click('dialog .main');
  await page.click('.x'); assert.equal(await opens(() => page.click('.sun')), 'https://example.com/');
  await page.getByRole('button', { name: 'Settings' }).click(); await page.getByRole('button', { name: 'Go back to Hivora' }).click(); await page.click('.x');
  await page.reload(); await page.fill('#q', 'tea'); assert.match(await opens(() => page.press('#q', 'Enter')), /ecosia/);
  await page.locator('.soon').first().click({ force: true }); assert.match(await page.textContent('#toast'), /isn't built yet/);
  await page.waitForTimeout(3800); if (shots) await page.screenshot({ path: `${shots}/dark.png` });
  for (const width of [320, 390, 800]) { await page.setViewportSize({ width, height: 844 }); assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}`); }
  assert.deepEqual(errors, []);
  console.log('Browser test passed');
} finally { await browser.close(); server.close(); }

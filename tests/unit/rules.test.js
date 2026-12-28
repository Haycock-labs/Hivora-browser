import test from 'node:test';
import assert from 'node:assert/strict';
import { toUrl, resolve } from '../../app/js/navigation.js';
import * as L from '../../app/js/lists.js';
import { clean, HIVORA } from '../../app/js/settings.js';

test('addresses are recognised', () => {
  assert.equal(toUrl('hivora.uk/app/'), 'https://hivora.uk/app/');
  assert.equal(toUrl('http://example.com'), 'http://example.com/');
  assert.equal(toUrl('localhost:3000/x'), 'https://localhost:3000/x');
  assert.equal(toUrl('192.168.1.1'), 'https://192.168.1.1/');
});
test('unsafe or odd input is never an address', () => {
  for (const x of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/passwd', 'intent://x', 'https://bank.com@evil.example', '3.14', '', 'hello', 'two words.com']) assert.equal(toUrl(x), null, x);
});
test('everything else becomes an encoded search', () => {
  assert.equal(resolve('fish & chips', 'google').url, 'https://www.google.com/search?q=fish%20%26%20chips');
  assert.match(resolve('javascript:alert(1)', 'nope').url, /^https:\/\/duckduckgo\.com/);
  assert.match(resolve('x', 'constructor').url, /^https:\/\/duckduckgo\.com/);
  assert.equal(resolve('  '), null);
});
test('lists', () => {
  const a = { url: 'https://a.com/', title: 'A' }, b = { url: 'https://b.com/', title: 'B' };
  assert.equal(L.put([a], { ...a, title: 'New' }).length, 1);
  let hist = L.visit([], a, 1); hist = L.visit(hist, a, 2); assert.equal(hist.length, 1);
  hist = L.visit(hist, b, 3); hist = L.visit(hist, a, 4);
  assert.deepEqual(L.recent(hist, 5).map((x) => x.title), ['A', 'B']);
  assert.equal(L.forget(hist, 4, a.url).length, 2);
  assert.equal(L.find(hist, 'B.COM').length, 1);
});
test('damaged settings fall back safely', () => {
  assert.deepEqual(clean(null).home, HIVORA);
  assert.deepEqual(clean({ home: { url: 'javascript:1' } }).home, HIVORA);
});

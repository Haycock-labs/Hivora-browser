import { load, save } from './js/storage.js';
import { ENGINES, resolve, toUrl, hostOf } from './js/navigation.js';
import * as lists from './js/lists.js';
import { getSettings, setSettings, HIVORA } from './js/settings.js';
import { engine } from './js/engine.js';
import { h, icon, hivoraMark } from './js/dom.js';

const $ = (id) => document.getElementById(id);
const STARTERS = [
  { url: 'https://www.bbc.co.uk/news', title: 'BBC News' },
  { url: 'https://www.youtube.com/', title: 'YouTube' },
  { url: 'https://en.wikipedia.org/', title: 'Wikipedia' },
  { url: 'https://www.metoffice.gov.uk/', title: 'Met Office' },
];
const store = {
  get: (k) => { const v = load(k, k === 'shortcuts' ? STARTERS : []); return Array.isArray(v) ? v.filter((x) => x && toUrl(x.url)) : []; },
  set: (k, v) => { if (!save(k, v)) toast('This browser is blocking storage, so changes last until you close the page'); },
};
let editing = false;
let toastTimer;
const toastBox = $('toast'); // kept, because it moves into the open sheet and back

function toast(text) {
  const t = toastBox; // a popover, so it shows on top; inside the sheet, so screen readers still announce it
  const place = $('sheet').open ? $('sheet') : document.body;
  if (t.isConnected && t.matches(':popover-open')) t.hidePopover();
  place.append(t);
  t.showPopover(); t.textContent = text;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { if (t.isConnected && t.matches(':popover-open')) t.hidePopover(); }, 3500);
}
function open(url, title) {
  store.set('history', lists.visit(store.get('history'), { url, title }, Date.now()));
  engine.open(url);
  drawRecent();
}

/* Start page ------------------------------------------------------------ */
function drawSun() {
  const { home } = getSettings();
  const own = home.url === HIVORA.url;
  $('sun').replaceChildren(h('button', { type: 'button', className: 'sun', onclick: () => open(home.url, home.title) },
    own ? hivoraMark() : null,
    h('span', { className: 'sun-name' }, home.title),
    h('span', { className: 'sun-go' }, `Open ${home.title}`)));
}
function drawShortcuts() {
  const items = store.get('shortcuts');
  $('edit').textContent = editing ? 'Done' : 'Edit';
  $('edit').setAttribute('aria-pressed', editing);
  $('shortcuts').replaceChildren(
    ...items.map((s) => h('li', {},
      h('button', { type: 'button', className: 'tile', onclick: () => (editing ? shortcutForm(s) : open(s.url, s.title)), 'aria-label': editing ? `Edit ${s.title}` : s.title },
        h('span', { className: 'disc' }, [...s.title][0]?.toUpperCase() ?? '?'), h('span', { className: 'name' }, s.title)),
      editing && h('button', { type: 'button', className: 'badge', 'aria-label': `Remove ${s.title}`, onclick: () => { store.set('shortcuts', lists.remove(items, s.url)); drawShortcuts(); } }, icon('close')))),
    h('li', {}, h('button', { type: 'button', className: 'tile add', onclick: () => shortcutForm() }, h('span', { className: 'disc' }, icon('plus')), h('span', { className: 'name' }, 'Add'))));
}
function row(item, ...actions) {
  return h('li', {}, h('button', { type: 'button', className: 'row', onclick: () => open(item.url, item.title) },
    h('span', { className: 'row-title' }, item.title), h('span', { className: 'row-host' }, hostOf(item.url))), ...actions);
}
function drawRecent() {
  const items = lists.recent(store.get('history'), 4);
  $('all-history').hidden = !items.length;
  $('recent').replaceChildren(...(items.length ? items.map((x) => row(x)) : [h('li', { className: 'empty' }, 'Sites you open will appear here.')]));
}
function drawBar() {
  const soon = (name, label) => h('button', { type: 'button', className: 'soon', 'aria-disabled': 'true', onclick: () => toast(`${label} needs the installed app. It isn't built yet.`) }, icon(name), h('span', {}, label), h('small', {}, 'Soon'));
  const live = (name, label, fn) => h('button', { type: 'button', onclick: fn }, icon(name), h('span', {}, label));
  $('bar').replaceChildren(soon('back', 'Back'), soon('forward', 'Forward'), live('library', 'Library', () => library()), soon('tabs', 'Tabs'), live('settings', 'Settings', settings));
}

/* Sheets ---------------------------------------------------------------- */
function sheet(title, ...body) {
  const d = $('sheet');
  d.replaceChildren(h('div', { className: 'sheet-head' }, h('h2', { id: 'sheet-title' }, title), h('button', { type: 'button', className: 'x', 'aria-label': 'Close', onclick: () => d.close() }, icon('close'))), ...body);
  if (!d.open) d.showModal();
}
$('sheet').addEventListener('click', (e) => { if (e.target === $('sheet')) $('sheet').close(); });

/** One form for shortcuts, bookmarks and the homepage: a name and an address. */
function siteForm(title, button, start, done) {
  const error = h('p', { className: 'error', role: 'alert' });
  const name = h('input', { type: 'text', value: start?.title ?? '', maxLength: 40, id: 'f-name' });
  const addr = h('input', { type: 'text', value: start?.url ?? '', id: 'f-url', inputMode: 'url', autocapitalize: 'none', spellcheck: false, placeholder: 'example.co.uk' });
  sheet(title, h('form', { className: 'fields', onsubmit: (e) => {
    e.preventDefault();
    const url = toUrl(addr.value);
    if (!url) { error.textContent = 'Enter a web address, such as example.co.uk'; addr.focus(); return; }
    done({ url, title: name.value.trim() || hostOf(url) });
  } }, h('label', { htmlFor: 'f-url' }, 'Address'), addr, h('label', { htmlFor: 'f-name' }, 'Name (optional)'), name, error, h('button', { type: 'submit', className: 'main' }, button)));
}
function shortcutForm(old) {
  siteForm(old ? 'Edit shortcut' : 'Add shortcut', old ? 'Save shortcut' : 'Add shortcut', old, (site) => {
    let items = store.get('shortcuts');
    if (old && old.url !== site.url) items = lists.remove(items, site.url).map((x) => (x.url === old.url ? site : x));
    else items = lists.put(items, site);
    store.set('shortcuts', items); $('sheet').close(); drawShortcuts();
  });
}
function library(view = 'bookmarks') {
  const list = h('ul', { className: 'rows' });
  const search = h('input', { type: 'search', placeholder: `Search ${view}`, 'aria-label': `Search ${view}`, oninput: () => draw() });
  const small = (label, fn, aria) => h('button', { type: 'button', className: 'small', 'aria-label': aria, onclick: fn }, label);
  const footer = view === 'bookmarks'
    ? h('button', { type: 'button', className: 'main', onclick: () => siteForm('Add bookmark', 'Add bookmark', null, (s) => { store.set('bookmarks', lists.put(store.get('bookmarks'), s)); library(); }) }, 'Add bookmark')
    : h('button', { type: 'button', className: 'main', onclick: (e) => {
      if (e.target.dataset.sure) { store.set('history', []); drawRecent(); library('history'); toast('History cleared'); } else { e.target.dataset.sure = '1'; e.target.textContent = 'Tap again to clear all history'; }
    } }, 'Clear all history');
  function draw() {
    const all = store.get(view); const found = lists.find(all, search.value);
    search.hidden = !all.length; if (view === 'history') footer.hidden = !all.length;
    const marks = store.get('bookmarks');
    list.replaceChildren(...found.map((x) => (view === 'bookmarks'
      ? row(x, small('Remove', () => { store.set('bookmarks', lists.remove(all, x.url)); draw(); }, `Remove ${x.title}`))
      : row(x,
        !lists.has(marks, x.url) && small('Save', () => { store.set('bookmarks', lists.put(store.get('bookmarks'), x)); toast('Bookmark added'); draw(); }, `Bookmark ${x.title}`),
        small('Delete', () => { store.set('history', lists.forget(store.get('history'), x.at, x.url)); drawRecent(); draw(); }, `Delete ${x.title} from history`)))));
    if (!found.length) list.append(h('li', { className: 'empty' }, all.length ? 'Nothing matches that search.' : view === 'bookmarks' ? 'No bookmarks yet. Add one below.' : 'No history yet.'));
  }
  const tab = (id, label) => h('button', { type: 'button', 'aria-pressed': String(view === id), onclick: () => library(id) }, label);
  sheet('Library', h('div', { className: 'switch' }, tab('bookmarks', 'Bookmarks'), tab('history', 'History')), search, list, footer);
  draw();
}
function settings() {
  const s = getSettings();
  const pick = (id, label, options, value, fn) => [h('label', { htmlFor: id }, label), h('select', { id, onchange: (e) => fn(e.target.value) }, options.map(([v, t]) => h('option', { value: v, selected: v === value }, t)))];
  const own = s.home.url === HIVORA.url;
  sheet('Settings', h('div', { className: 'fields' },
    ...pick('s-theme', 'Appearance', [['system', 'Match my phone'], ['light', 'Light'], ['dark', 'Dark']], s.theme, (v) => { setSettings({ theme: v }); theme(); }),
    ...pick('s-engine', 'Search engine', Object.entries(ENGINES).map(([k, e]) => [k, e.name]), s.engine, (v) => setSettings({ engine: v })),
    h('h3', {}, 'Homepage'), h('p', {}, `${s.home.title} (${hostOf(s.home.url)})`),
    h('button', { type: 'button', className: 'plain', onclick: () => siteForm('Change homepage', 'Set as homepage', own ? null : s.home, (home) => { setSettings({ home }); drawSun(); settings(); }) }, 'Change homepage'),
    !own && h('button', { type: 'button', className: 'plain', onclick: () => { setSettings({ home: HIVORA }); drawSun(); settings(); } }, 'Go back to Hivora'),
    h('h3', {}, 'Privacy'), h('p', {}, 'Bookmarks, history and settings stay on this device. Private tabs, cookie controls and tracker blocking are not built yet.')));
}
function about() {
  sheet('Web preview', h('p', {}, 'This is the start page of a new browser, running as a web page. A web page can\u2019t hold other websites, so anything you open goes to your phone\u2019s own browser.'),
    h('p', {}, 'Back, Forward and Tabs are marked Soon. They arrive with the installed app.'));
}
function theme() {
  const { theme: t } = getSettings();
  if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--sky').trim();
}

$('address').addEventListener('submit', (e) => {
  e.preventDefault();
  const go = resolve($('q').value, getSettings().engine);
  if (!go) { $('q').focus(); return; }
  open(go.url, go.title); $('q').value = ''; $('q').blur();
});
$('edit').addEventListener('click', () => { editing = !editing; drawShortcuts(); });
$('all-history').addEventListener('click', () => library('history'));
$('about').addEventListener('click', about);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
theme(); drawSun(); drawShortcuts(); drawRecent(); drawBar();

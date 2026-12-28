// Builds elements with text nodes only, so page titles and typed text can never become HTML.
export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && k !== 'list' && !k.includes('-')) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const NS = 'http://www.w3.org/2000/svg';
const PATHS = {
  back: 'M15 5l-7 7 7 7', forward: 'M9 5l7 7-7 7',
  library: 'M6 4h12v16l-6-4.5L6 20z', tabs: 'M4 8h12v12H4zM8 8V4h12v12h-4',
  settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5',
  close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14',
};
export function icon(name) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.classList.add('icon');
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', PATHS[name]); s.append(p);
  return s;
}
/** Hivora's own three-cell mark. */
export function hivoraMark() {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 22'); s.setAttribute('aria-hidden', 'true'); s.classList.add('mark');
  for (const [x, y] of [[12, 6], [6.6, 15.4], [17.4, 15.4]]) {
    const pts = [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 6 + (i * Math.PI) / 3; return `${(x + 5.4 * Math.cos(a)).toFixed(2)},${(y + 5.4 * Math.sin(a)).toFixed(2)}`; });
    const g = document.createElementNS(NS, 'polygon'); g.setAttribute('points', pts.join(' ')); s.append(g);
  }
  return s;
}

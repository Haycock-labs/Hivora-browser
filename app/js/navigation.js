// Turns what someone types into a safe web address or a search. No DOM in here.
export const ENGINES = {
  duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
  google: { name: 'Google', url: 'https://www.google.com/search?q=' },
  bing: { name: 'Bing', url: 'https://www.bing.com/search?q=' },
  ecosia: { name: 'Ecosia', url: 'https://www.ecosia.org/search?q=' },
};

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;
const HOST = /^(localhost|\d{1,3}(\.\d{1,3}){3}|([a-z0-9\u00a1-\uffff]([a-z0-9\u00a1-\uffff-]*[a-z0-9\u00a1-\uffff])?\.)+(?!\d+$)[a-z0-9\u00a1-\uffff-]{2,})$/i;

/** A normalised http(s) address, or null. javascript:, data:, file: and the rest are never returned. */
export function toUrl(text) {
  const t = String(text).trim();
  if (!t || /\s/.test(t)) return null;
  const hasScheme = /^https?:\/\//i.test(t);
  if (!hasScheme && !HOST.test(t.split(/[/?#]/)[0].replace(/:\d+$/, ''))) return null;
  try {
    const u = new URL(hasScheme ? t : `https://${t}`);
    if (!/^https?:$/.test(u.protocol) || !u.hostname) return null;
    if (u.username || u.password) return null; // https://bank.com@evil.example style tricks
    if (IPV4.test(t.split(/[/?#:]/)[0]) && !IPV4.test(u.hostname)) return null;
    return u.href;
  } catch { return null; }
}

/** Address if it looks like one, otherwise a search with the chosen engine. Null when empty. */
export function resolve(text, engine = 'duckduckgo') {
  const t = String(text).trim();
  if (!t) return null;
  const url = toUrl(t);
  if (url) return { url, title: hostOf(url), search: false };
  const e = Object.hasOwn(ENGINES, engine) ? ENGINES[engine] : ENGINES.duckduckgo;
  return { url: e.url + encodeURIComponent(t), title: t, search: true };
}

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return ''; }
}

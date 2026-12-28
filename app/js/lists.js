// Pure list rules for shortcuts, bookmarks and history. No DOM, no storage.
export const HISTORY_LIMIT = 500;

/** Adds or renames one saved site. The address is the identity, so there are never duplicates. */
export function put(list, { url, title }) {
  const at = list.findIndex((x) => x.url === url);
  if (at < 0) return [...list, { url, title }];
  return list.map((x, i) => (i === at ? { ...x, title } : x));
}
export const remove = (list, url) => list.filter((x) => x.url !== url);
export const has = (list, url) => list.some((x) => x.url === url);

/** Newest first. Reopening the newest page only updates its time. */
export function visit(history, { url, title }, at) {
  const rest = history[0]?.url === url ? history.slice(1) : history;
  return [{ url, title, at }, ...rest].slice(0, HISTORY_LIMIT);
}
export const forget = (history, at, url) => history.filter((x) => !(x.at === at && x.url === url));

/** The most recent visit to each address. */
export function recent(history, count) {
  const seen = new Set();
  return history.filter((x) => !seen.has(x.url) && seen.add(x.url)).slice(0, count);
}
export function find(list, words) {
  const w = words.trim().toLowerCase();
  return w ? list.filter((x) => `${x.title} ${x.url}`.toLowerCase().includes(w)) : list;
}

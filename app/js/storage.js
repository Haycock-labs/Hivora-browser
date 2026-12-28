// Local storage behind one small interface. Falls back to memory when the browser refuses storage.
const PREFIX = 'nova.'; // GitHub Pages sites share one origin, so every key is prefixed.
const memory = new Map();

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw !== null) return JSON.parse(raw);
  } catch { /* unavailable or damaged: use what we have in memory */ }
  return memory.has(key) ? structuredClone(memory.get(key)) : structuredClone(fallback);
}

export function save(key, value) {
  memory.set(key, structuredClone(value));
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
}

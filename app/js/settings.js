import { load, save } from './storage.js';
import { ENGINES, toUrl } from './navigation.js';

export const HIVORA = { url: 'https://hivora.uk/app/', title: 'Hivora' };
export const DEFAULTS = { engine: 'duckduckgo', theme: 'system', home: HIVORA };

/** Repairs anything missing or damaged so a bad saved value can never break the start page. */
export function clean(s) {
  const o = s && typeof s === 'object' ? s : {};
  const url = toUrl(o.home?.url ?? '');
  return {
    engine: Object.hasOwn(ENGINES, o.engine) ? o.engine : DEFAULTS.engine,
    theme: ['system', 'light', 'dark'].includes(o.theme) ? o.theme : DEFAULTS.theme,
    home: url ? { url, title: String(o.home.title || url).slice(0, 40) } : HIVORA,
  };
}
export const getSettings = () => clean(load('settings', DEFAULTS));
export function setSettings(change) {
  const next = clean({ ...getSettings(), ...change });
  save('settings', next);
  return next;
}

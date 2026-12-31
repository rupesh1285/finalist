import { useEffect, useState } from 'react';
import { stored } from '../utils/problems';

const KEY = 'editor_prefs', DEFAULTS = { size: 14, tab: 4, wrap: true, suggest: true };

/** How you like your editor. Kept on this device, also after signing out. */
export default function usePrefs() {
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULTS, ...stored(KEY, {}) }));
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(prefs)), [prefs]);
  return [prefs, (change) => setPrefs((now) => ({ ...now, ...change }))];
}

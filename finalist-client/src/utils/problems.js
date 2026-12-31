export const LEVELS = ['Basic', 'Easy', 'Medium', 'Hard'];
export const slugOf = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Reads a JSON value from localStorage, or the fallback if it is missing or damaged. */
export function stored(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

/** Saves a list of problem ids and tells the other pages and tabs. */
export function shareIds(key, ids) {
  const newValue = JSON.stringify(ids);
  localStorage.setItem(key, newValue);
  window.dispatchEvent(new StorageEvent('storage', { key, newValue }));
}

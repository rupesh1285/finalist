import { useSyncExternalStore } from 'react';

// Dark unless the visitor picked light. index.html sets it before the first paint, so the page never flashes.
const listeners = new Set();
const read = () => document.documentElement.dataset.theme || 'dark';

export function setTheme(next) {
  const apply = () => {
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]').content = next === 'light' ? '#f2f4f7' : '#14161a';
    listeners.forEach((l) => l());
  };
  localStorage.setItem('theme', next); // no "finalist_" in the name: signing out keeps it
  if (document.startViewTransition) document.startViewTransition(apply); else apply();
}
export const toggleTheme = () => setTheme(read() === 'dark' ? 'light' : 'dark');
export const useTheme = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, read);

import { toggleTheme, useTheme } from '../theme';

export default function ThemeToggle() {
  const dark = useTheme() === 'dark', text = dark ? 'Light mode' : 'Dark mode';
  return <button type="button" className="tool" onClick={toggleTheme} aria-label={text} data-tooltip={text}><i className={dark ? 'ri-sun-line' : 'ri-moon-line'} aria-hidden="true" /></button>;
}

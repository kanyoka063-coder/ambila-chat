'use client';
import { applyTheme } from '../lib/profile';

export default function ThemeButton({ className = 'btn g' }) {
  const toggle = () =>
    applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  return <button type="button" className={className} onClick={toggle}>Light / dark</button>;
}

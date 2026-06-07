import { createContext, useContext, useEffect, useState } from 'react';

const THEMES = [
  { id: 'navy',       name: 'Navy & White',       primary: '#0b1e3f', secondary: '#1e3a8a', bg: '#f1f5f9', surface: '#ffffff' },
  { id: 'orange',     name: 'Orange & White',     primary: '#c2410c', secondary: '#f97316', bg: '#fff7ed', surface: '#ffffff' },
  { id: 'blue',       name: 'Blue & White',       primary: '#1e40af', secondary: '#3b82f6', bg: '#eff6ff', surface: '#ffffff' },
  { id: 'green',      name: 'Green & White',      primary: '#166534', secondary: '#22c55e', bg: '#f0fdf4', surface: '#ffffff' },
  { id: 'purple',     name: 'Purple & White',     primary: '#6b21a8', secondary: '#a855f7', bg: '#faf5ff', surface: '#ffffff' },
  { id: 'teal',       name: 'Teal & White',       primary: '#115e59', secondary: '#14b8a6', bg: '#f0fdfa', surface: '#ffffff' },
  { id: 'rose',       name: 'Rose & White',       primary: '#9f1239', secondary: '#f43f5e', bg: '#fff1f2', surface: '#ffffff' },
  { id: 'slate',      name: 'Slate & White',      primary: '#1e293b', secondary: '#475569', bg: '#f8fafc', surface: '#ffffff' },
  { id: 'rust',       name: 'Rust & Cream',       primary: '#7c2d12', secondary: '#b45309', bg: '#fef3c7', surface: '#fffbeb' },
  { id: 'cream',      name: 'Cream & Brown',      primary: '#92400e', secondary: '#d97706', bg: '#fffbeb', surface: '#ffffff' },
  { id: 'peach',      name: 'Peach & Coral',      primary: '#c2410c', secondary: '#fb923c', bg: '#fff5f0', surface: '#ffffff' },
  { id: 'black',      name: 'Black & White',      primary: '#000000', secondary: '#333333', bg: '#fafafa', surface: '#ffffff' },
  { id: 'graphite',   name: 'Graphite & Silver',  primary: '#374151', secondary: '#6b7280', bg: '#f3f4f6', surface: '#ffffff' },
  { id: 'rustlight',  name: 'Rust Light & Cream', primary: '#9a3412', secondary: '#c2410c', bg: '#fef3c7', surface: '#ffffff' },
];

const ThemeContext = createContext(null);

export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const stored = localStorage.getItem('hrms-theme');
  const [theme, setTheme] = useState(() => THEMES.find(t => t.id === stored) || THEMES[0]);

  useEffect(() => {
    localStorage.setItem('hrms-theme', theme.id);
    const root = document.documentElement;
    root.style.setProperty('--primary', theme.primary);
    root.style.setProperty('--primary-light', theme.secondary);
    root.style.setProperty('--primary-lighter', theme.secondary);
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--surface', theme.surface);
  }, [theme]);

  const value = { themes: THEMES, theme, setTheme };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

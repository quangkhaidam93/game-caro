export type ThemeName = 'dark' | 'light';

export interface AppTheme {
  name: ThemeName;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  primaryHover: string;
  danger: string;
  success: string;
  gridLine: string;
  cellBg: string;
  cellHover: string;
  x: string;
  o: string;
  highlight: string;
  overlay: string;
}

const dark: AppTheme = {
  name: 'dark',
  bg: '#0f172a',
  surface: '#1e293b',
  surfaceAlt: '#334155',
  border: '#334155',
  text: '#e2e8f0',
  muted: '#94a3b8',
  primary: '#3b82f6',
  primaryHover: '#2563eb',
  danger: '#ef4444',
  success: '#22c55e',
  gridLine: '#475569',
  cellBg: '#0f172a',
  cellHover: '#1e293b',
  x: '#f87171',
  o: '#60a5fa',
  highlight: '#facc15',
  overlay: 'rgba(15, 23, 42, 0.75)',
};

const light: AppTheme = {
  name: 'light',
  bg: '#f8fafc',
  surface: '#ffffff',
  surfaceAlt: '#e2e8f0',
  border: '#cbd5e1',
  text: '#0f172a',
  muted: '#64748b',
  primary: '#2563eb',
  primaryHover: '#1d4ed8',
  danger: '#dc2626',
  success: '#16a34a',
  gridLine: '#cbd5e1',
  cellBg: '#ffffff',
  cellHover: '#f1f5f9',
  x: '#dc2626',
  o: '#2563eb',
  highlight: '#eab308',
  overlay: 'rgba(255, 255, 255, 0.85)',
};

export const themes: Record<ThemeName, AppTheme> = { dark, light };

declare module 'styled-components' {
  export interface DefaultTheme extends AppTheme {}
}

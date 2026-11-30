import { BlogTheme } from './blogTypes';

export interface ThemeConfig {
  id: BlogTheme;
  name: string;
  bg: string;
  canvasBg: string;
  text: string;
  textMuted: string;
  border: string;
  cardBg: string;
  codeBg: string;
  accent: string;
  selectionBg: string;
  calloutBg: string;
}

export const THEMES: Record<BlogTheme, ThemeConfig> = {
  dark: {
    id: 'dark',
    name: 'ReCall Dark',
    bg: '#0a0a0a',
    canvasBg: '#0f0f0f',
    text: '#f3f4f6',
    textMuted: '#9ca3af',
    border: '#27272a',
    cardBg: '#141414',
    codeBg: '#000000',
    accent: '#10b981',
    selectionBg: '#064e3b',
    calloutBg: '#18181b',
  },
  light: {
    id: 'light',
    name: 'Clean Light',
    bg: '#ffffff',
    canvasBg: '#f9fafb',
    text: '#111827',
    textMuted: '#6b7280',
    border: '#e5e7eb',
    cardBg: '#ffffff',
    codeBg: '#f3f4f6',
    accent: '#2563eb',
    selectionBg: '#dbeafe',
    calloutBg: '#f3f4f6',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight OLED',
    bg: '#000000',
    canvasBg: '#000000',
    text: '#ffffff',
    textMuted: '#a1a1aa',
    border: '#3f3f46',
    cardBg: '#09090b',
    codeBg: '#121214',
    accent: '#06b6d4',
    selectionBg: '#164e63',
    calloutBg: '#18181b',
  },
  sepia: {
    id: 'sepia',
    name: 'Vintage Sepia',
    bg: '#fbf0d9',
    canvasBg: '#f6ebd4',
    text: '#2c2523',
    textMuted: '#70645c',
    border: '#e2d5bd',
    cardBg: '#fff8ea',
    codeBg: '#ece0c8',
    accent: '#c2410c',
    selectionBg: '#fed7aa',
    calloutBg: '#ede3cd',
  },
  minimal: {
    id: 'minimal',
    name: 'Minimal Focus',
    bg: '#121212',
    canvasBg: '#181818',
    text: '#e4e4e7',
    textMuted: '#71717a',
    border: 'transparent',
    cardBg: '#1f1f23',
    codeBg: '#0d0d0f',
    accent: '#a855f7',
    selectionBg: '#581c87',
    calloutBg: '#27272a',
  },
};

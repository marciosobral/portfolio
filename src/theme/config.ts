export const modes = ['light', 'dark'] as const;
export type Mode = (typeof modes)[number];

export const themeFamily = 'flexoki';
export const themeTransition: 'linear' | 'radial' = 'linear';

export const themeColors = {
  light: '#ffffff',
  dark: '#100f0f',
} satisfies Record<Mode, string>;

export const MODE_STORAGE_KEY = 'mode';
export const VISIT_STORAGE_KEY = 'visited';
export const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

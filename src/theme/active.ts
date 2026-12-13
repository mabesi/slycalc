export type ThemeId = 'xen' | 'modern' | 'ember' | 'orchid';
export type ThemeMode = 'dark' | 'light';

let activeTheme: ThemeId = 'xen';
let activeMode: ThemeMode = 'dark';

export function setActiveTheme(theme: ThemeId, mode: ThemeMode = 'dark'): void {
  activeTheme = theme;
  activeMode = mode;
}

export function getActiveTheme(): ThemeId {
  return activeTheme;
}

export function getActiveMode(): ThemeMode {
  return activeMode;
}

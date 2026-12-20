import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

import { getActiveMode, getActiveTheme, type ThemeId, type ThemeMode } from './active';

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentBright: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  danger: string;
  dangerDeep: string;
  success: string;
  cyan: string;
  cyanSoft: string;
  cyanDeep: string;
  cyanShadow: string;
  violet: string;
  violetSoft: string;
  violetDeep: string;
  violetShadow: string;
  violetDeepest: string;
  pink: string;
  pinkDeep: string;
  gold: string;
  goldDeep: string;
  goldSoft: string;
  goldWarm: string;
  heart: string;
  steel: string;
  panel: string;
  onAccent: string;
  onGold: string;
}

export interface ThemeRadius {
  sm: number;
  md: number;
  lg: number;
}

interface ThemePalette {
  colors: ThemeColors;
  radius: ThemeRadius;
}

const XEN_DARK: ThemeColors = {
  bg: '#06080F',
  surface: '#0E1322',
  surfaceElevated: '#161E34',
  border: '#2C3A63',
  borderStrong: '#2E3A52',
  accent: '#E9B25C',
  accentBright: '#F6DEB4',
  text: '#E8EEF6',
  textSecondary: '#B5C7DB',
  textMuted: '#96AAC1',
  danger: '#FB7185',
  dangerDeep: '#781E32',
  success: '#34D399',
  cyan: '#67E8F9',
  cyanSoft: '#A5F3FC',
  cyanDeep: '#22D3EE',
  cyanShadow: '#0891B2',
  violet: '#C4B5FD',
  violetSoft: '#DDD6FE',
  violetDeep: '#A78BFA',
  violetShadow: '#4C1D95',
  violetDeepest: '#1E1437',
  pink: '#F0ABFC',
  pinkDeep: '#E879F9',
  gold: '#FDE047',
  goldDeep: '#FBBF24',
  goldSoft: '#FDE68A',
  goldWarm: '#EDBA72',
  heart: '#E76A6A',
  steel: '#96B4D2',
  panel: '#0A1428',
  onAccent: '#0B101B',
  onGold: '#171207',
};

const MODERN_DARK: ThemeColors = {
  bg: '#0F131E',
  surface: '#0B1119',
  surfaceElevated: '#102631',
  border: '#243447',
  borderStrong: '#2E4155',
  accent: '#8CF28C',
  accentBright: '#C9FFCB',
  text: '#E6F2F4',
  textSecondary: '#B9CAD2',
  textMuted: '#97ABB6',
  danger: '#F87171',
  dangerDeep: '#7A2430',
  success: '#34D399',
  cyan: '#7FE7E3',
  cyanSoft: '#B9F7F5',
  cyanDeep: '#22D3EE',
  cyanShadow: '#0E7490',
  violet: '#B4A5FF',
  violetSoft: '#D8CCFF',
  violetDeep: '#8B5CF6',
  violetShadow: '#4C1D95',
  violetDeepest: '#191033',
  pink: '#C084FC',
  pinkDeep: '#A855F7',
  gold: '#A7F3D0',
  goldDeep: '#6EE7B7',
  goldSoft: '#D1FAE5',
  goldWarm: '#8CF28C',
  heart: '#FB7185',
  steel: '#8FA9B4',
  panel: '#0C1620',
  onAccent: '#04140A',
  onGold: '#04140A',
};

const EMBER_DARK: ThemeColors = {
  bg: '#120D0B',
  surface: '#1A1411',
  surfaceElevated: '#241A14',
  border: '#3A2A22',
  borderStrong: '#4A352A',
  accent: '#FF8A5B',
  accentBright: '#FFC2A3',
  text: '#F7ECE4',
  textSecondary: '#DDCBC0',
  textMuted: '#B8A498',
  danger: '#FF6B6B',
  dangerDeep: '#7A2430',
  success: '#7BD88F',
  cyan: '#FFC38A',
  cyanSoft: '#FFE1C6',
  cyanDeep: '#F59E5B',
  cyanShadow: '#8A4B22',
  violet: '#F0A88C',
  violetSoft: '#F7C9B8',
  violetDeep: '#D97757',
  violetShadow: '#6E2A1C',
  violetDeepest: '#2A1410',
  pink: '#F2A65A',
  pinkDeep: '#E08A4E',
  gold: '#FFD9A0',
  goldDeep: '#F2B872',
  goldSoft: '#FFE9C9',
  goldWarm: '#FFB27A',
  heart: '#FF7A6E',
  steel: '#B59C8C',
  panel: '#1A100C',
  onAccent: '#1A0D06',
  onGold: '#1A0D06',
};

const ORCHID_DARK: ThemeColors = {
  bg: '#0F0B16',
  surface: '#171022',
  surfaceElevated: '#211530',
  border: '#33224A',
  borderStrong: '#422E5E',
  accent: '#FF8FD8',
  accentBright: '#FFC4EC',
  text: '#F2EBFF',
  textSecondary: '#D6C9E9',
  textMuted: '#B4A2CB',
  danger: '#FF6B8A',
  dangerDeep: '#7A2430',
  success: '#7BE0B0',
  cyan: '#C9B2FF',
  cyanSoft: '#E6DCFF',
  cyanDeep: '#A98BFF',
  cyanShadow: '#5B3FA8',
  violet: '#C4A7FF',
  violetSoft: '#E3D4FF',
  violetDeep: '#7C5CFF',
  violetShadow: '#4C2A9E',
  violetDeepest: '#1D1030',
  pink: '#FF8FD8',
  pinkDeep: '#F06BC8',
  gold: '#FFD6F2',
  goldDeep: '#FFB3E6',
  goldSoft: '#FFE9F8',
  goldWarm: '#FF8FD8',
  heart: '#FF6B8A',
  steel: '#B3A0C9',
  panel: '#150E20',
  onAccent: '#1A0620',
  onGold: '#1A0620',
};

const XEN_LIGHT: ThemeColors = {
  bg: '#EEF2F8',
  surface: '#FFFFFF',
  surfaceElevated: '#F4F7FC',
  border: '#C9D4E6',
  borderStrong: '#B4C2D9',
  accent: '#8A5C00',
  accentBright: '#7A5200',
  text: '#121A2A',
  textSecondary: '#33475F',
  textMuted: '#4A5D74',
  danger: '#C81E3A',
  dangerDeep: '#7A2430',
  success: '#0F7A5A',
  cyan: '#0E7490',
  cyanSoft: '#155E75',
  cyanDeep: '#0891B2',
  cyanShadow: '#0E7490',
  violet: '#5B21B6',
  violetSoft: '#6D28D9',
  violetDeep: '#7C3AED',
  violetShadow: '#C4B5FD',
  violetDeepest: '#DDD6FE',
  pink: '#BE185D',
  pinkDeep: '#DB2777',
  gold: '#8A5A00',
  goldDeep: '#B45309',
  goldSoft: '#D97706',
  goldWarm: '#A16207',
  heart: '#C0392B',
  steel: '#5B6E7C',
  panel: '#FFFFFF',
  onAccent: '#FFFFFF',
  onGold: '#FFFFFF',
};

const MODERN_LIGHT: ThemeColors = {
  bg: '#F2F5F9',
  surface: '#FFFFFF',
  surfaceElevated: '#E7F0F3',
  border: '#D0DCE3',
  borderStrong: '#B9CAD4',
  accent: '#116B33',
  accentBright: '#166534',
  text: '#0F2028',
  textSecondary: '#2F4955',
  textMuted: '#465E6A',
  danger: '#C81E1E',
  dangerDeep: '#7F1D1D',
  success: '#047857',
  cyan: '#0F766E',
  cyanSoft: '#115E59',
  cyanDeep: '#0D9488',
  cyanShadow: '#0F766E',
  violet: '#5B21B6',
  violetSoft: '#6D28D9',
  violetDeep: '#6D28D9',
  violetShadow: '#C4B5FD',
  violetDeepest: '#DDD6FE',
  pink: '#BE185D',
  pinkDeep: '#DB2777',
  gold: '#047857',
  goldDeep: '#065F46',
  goldSoft: '#059669',
  goldWarm: '#15803D',
  heart: '#DC2626',
  steel: '#5F7683',
  panel: '#FFFFFF',
  onAccent: '#FFFFFF',
  onGold: '#FFFFFF',
};

const EMBER_LIGHT: ThemeColors = {
  bg: '#F8F2ED',
  surface: '#FFFFFF',
  surfaceElevated: '#F4E7DE',
  border: '#E4D3C6',
  borderStrong: '#D3BBA9',
  accent: '#AB3A0B',
  accentBright: '#9A3412',
  text: '#2B1A12',
  textSecondary: '#533B2C',
  textMuted: '#614A3A',
  danger: '#C81E3A',
  dangerDeep: '#7A2430',
  success: '#0F7A5A',
  cyan: '#A34708',
  cyanSoft: '#92400E',
  cyanDeep: '#C2410C',
  cyanShadow: '#B45309',
  violet: '#9A3412',
  violetSoft: '#7C2D12',
  violetDeep: '#9A3412',
  violetShadow: '#FED7AA',
  violetDeepest: '#FFEDD5',
  pink: '#B45309',
  pinkDeep: '#92400E',
  gold: '#92400E',
  goldDeep: '#78350F',
  goldSoft: '#B45309',
  goldWarm: '#C2410C',
  heart: '#C0392B',
  steel: '#7A6353',
  panel: '#FFFFFF',
  onAccent: '#FFFFFF',
  onGold: '#FFFFFF',
};

const ORCHID_LIGHT: ThemeColors = {
  bg: '#F7F3FB',
  surface: '#FFFFFF',
  surfaceElevated: '#F0E8F8',
  border: '#E2D6EF',
  borderStrong: '#D0BCE4',
  accent: '#BE185D',
  accentBright: '#9D174D',
  text: '#261534',
  textSecondary: '#4A365E',
  textMuted: '#5F4A74',
  danger: '#C81E3A',
  dangerDeep: '#7A2430',
  success: '#0F7A5A',
  cyan: '#6D28D9',
  cyanSoft: '#5B21B6',
  cyanDeep: '#7C3AED',
  cyanShadow: '#6D28D9',
  violet: '#6D28D9',
  violetSoft: '#5B21B6',
  violetDeep: '#7C3AED',
  violetShadow: '#DDD6FE',
  violetDeepest: '#EDE9FE',
  pink: '#BE185D',
  pinkDeep: '#9D174D',
  gold: '#9D174D',
  goldDeep: '#831843',
  goldSoft: '#BE185D',
  goldWarm: '#DB2777',
  heart: '#C0392B',
  steel: '#756386',
  panel: '#FFFFFF',
  onAccent: '#FFFFFF',
  onGold: '#FFFFFF',
};

export const PALETTES: Record<ThemeId, Record<ThemeMode, ThemePalette>> = {
  xen: {
    dark: { colors: XEN_DARK, radius: { sm: 10, md: 16, lg: 22 } },
    light: { colors: XEN_LIGHT, radius: { sm: 10, md: 16, lg: 22 } },
  },
  modern: {
    dark: { colors: MODERN_DARK, radius: { sm: 12, md: 16, lg: 22 } },
    light: { colors: MODERN_LIGHT, radius: { sm: 12, md: 16, lg: 22 } },
  },
  ember: {
    dark: { colors: EMBER_DARK, radius: { sm: 12, md: 16, lg: 22 } },
    light: { colors: EMBER_LIGHT, radius: { sm: 12, md: 16, lg: 22 } },
  },
  orchid: {
    dark: { colors: ORCHID_DARK, radius: { sm: 12, md: 16, lg: 22 } },
    light: { colors: ORCHID_LIGHT, radius: { sm: 12, md: 16, lg: 22 } },
  },
};


export function withAlpha(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const red = parseInt(value.slice(0, 2), 16);
  const green = parseInt(value.slice(2, 4), 16);
  const blue = parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function glow(hex: string, alpha: number): string {
  return getActiveTheme() === 'xen' && getActiveMode() === 'dark'
    ? withAlpha(hex, alpha)
    : 'transparent';
}

export const colors = new Proxy({} as ThemeColors, {
  get: (_target, key) =>
    PALETTES[getActiveTheme()][getActiveMode()].colors[key as keyof ThemeColors],
  ownKeys: () => Object.keys(PALETTES[getActiveTheme()][getActiveMode()].colors),
  getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});

export const radius = new Proxy({} as ThemeRadius, {
  get: (_target, key) =>
    PALETTES[getActiveTheme()][getActiveMode()].radius[key as keyof ThemeRadius],
  ownKeys: () => Object.keys(PALETTES[getActiveTheme()][getActiveMode()].radius),
  getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

const styleCache = new WeakMap<object, Map<string, NamedStyles<unknown>>>();

export function createThemedStyles<T extends NamedStyles<T>>(factory: () => T): T {
  return new Proxy({} as T, {
    get: (_target, key) => {
      const theme = `${getActiveTheme()}-${getActiveMode()}`;
      let cache = styleCache.get(factory);
      if (!cache) {
        cache = new Map();
        styleCache.set(factory, cache);
      }
      let styles = cache.get(theme) as T | undefined;
      if (!styles) {
        styles = factory();
        cache.set(theme, styles as NamedStyles<unknown>);
      }
      return Reflect.get(styles as object, key);
    },
  });
}

export const touch = {
  min: 44,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

export const fontSizes = {
  display: 30,
  title: 22,
  body: 15,
  label: 13,
  small: 11,
} as const;

export const tabular: TextStyle = { fontVariant: ['tabular-nums'] };

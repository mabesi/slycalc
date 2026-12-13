import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  setActiveTheme,
  type ThemeId,
  type ThemeMode,
} from './active';

export type ThemeModePreference = 'system' | 'dark' | 'light';

interface ThemeState {
  theme: ThemeId;
  mode: ThemeModePreference;
  setTheme: (theme: ThemeId) => void;
  setMode: (mode: ThemeModePreference) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'xen',
      mode: 'system',
      setTheme: (theme) => set({ theme }),
      setMode: (mode) => set({ mode }),
    }),
    {
      name: 'slycalc.theme',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ theme: state.theme, mode: state.mode }),
    },
  ),
);

export interface ResolvedTheme {
  theme: ThemeId;
  mode: ThemeMode;
}

export function useTheme(): ResolvedTheme {
  const theme = useThemeStore((state) => state.theme);
  const preference = useThemeStore((state) => state.mode);
  const system = useColorScheme();
  const mode: ThemeMode =
    preference === 'system' ? (system === 'light' ? 'light' : 'dark') : preference;

  setActiveTheme(theme, mode);
  return { theme, mode };
}

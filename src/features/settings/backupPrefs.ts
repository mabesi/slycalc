import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type BackupCategory = 'history' | 'favorites' | 'preferences';

interface BackupPrefsState {
  history: boolean;
  favorites: boolean;
  preferences: boolean;
  toggle: (category: BackupCategory) => void;
}

export const useBackupPrefs = create<BackupPrefsState>()(
  persist(
    (set) => ({
      history: true,
      favorites: true,
      preferences: true,
      toggle: (category) =>
        set((state) => ({ [category]: !state[category] }) as Partial<BackupPrefsState>),
    }),
    {
      name: 'slycalc.backup',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        history: state.history,
        favorites: state.favorites,
        preferences: state.preferences,
      }),
    },
  ),
);

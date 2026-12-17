import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const DEFAULT_HISTORY_LIMIT = 2000;
export const HISTORY_LIMIT_OPTIONS = [500, 1000, 2000, 5000];

interface HistoryPrefsState {
  limit: number;
  setLimit: (limit: number) => void;
}

export const useHistoryPrefs = create<HistoryPrefsState>()(
  persist(
    (set) => ({
      limit: DEFAULT_HISTORY_LIMIT,
      setLimit: (limit) => set({ limit }),
    }),
    {
      name: 'slycalc.historyPrefs',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ limit: state.limit }),
    },
  ),
);

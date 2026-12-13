import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type CurrencyCode = 'BRL' | 'USD' | 'EUR' | 'GBP';
export type CurrencyPreference = 'auto' | CurrencyCode;

interface CurrencyState {
  currency: CurrencyPreference;
  setCurrency: (currency: CurrencyPreference) => void;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set) => ({
      currency: 'auto',
      setCurrency: (currency) => set({ currency }),
    }),
    {
      name: 'slycalc:currency',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

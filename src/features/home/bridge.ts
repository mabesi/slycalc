import { create } from 'zustand';

interface CalcBridge {
  pending: string | null;
  setPending: (expression: string | null) => void;
}

/** Leva uma expressão do histórico para o visor da Home. */
export const useCalcBridge = create<CalcBridge>((set) => ({
  pending: null,
  setPending: (pending) => set({ pending }),
}));

import { create } from 'zustand';

import {
  addCalculation,
  clearNonFavoriteCalculations,
  deleteCalculation,
  deleteCalculations,
  listCalculations,
  setCalculationFavorite,
  trimCalculations,
} from '@/storage/history';
import { useHistoryPrefs } from '@/features/history/historyPrefs';
import { snapshotToolDraft } from '@/features/tools/draftStore';

export interface RecentCalculation {
  id: number;
  value: string;
  label: string;
  place?: string | null;
  occurredAt?: number | null;
  isFavorite: boolean;
  toolId: string | null;
  payload: string | null;
}

interface HistoryState {
  items: RecentCalculation[];
  loaded: boolean;
  load: () => Promise<void>;
  reload: () => Promise<void>;
  add: (item: {
    value: string;
    label: string;
    place?: string;
    occurredAt?: number;
    toolId?: string;
  }) => Promise<void>;
  remove: (id: number) => Promise<void>;
  clear: () => Promise<void>;
  toggleFavorite: (id: number) => Promise<void>;
  removeMany: (ids: number[]) => Promise<void>;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  items: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return;
    await get().reload();
  },

  reload: async () => {
    const rows = await listCalculations(50);
    set({
      loaded: true,
      items: rows.map((row) => ({
        id: row.id,
        value: row.result,
        label: row.expression,
        place: row.place,
        occurredAt: row.occurredAt,
        isFavorite: row.isFavorite,
        toolId: row.toolId,
        payload: row.payload,
      })),
    });
  },

  add: async ({ value, label, place, occurredAt, toolId }) => {
    const payload = toolId ? snapshotToolDraft(toolId) : null;
    const row = await addCalculation(label, value, { place, occurredAt, toolId, payload: payload ?? undefined });
    await trimCalculations(useHistoryPrefs.getState().limit);
    set((state) => ({
      items: [
        {
          id: row.id,
          value: row.result,
          label: row.expression,
          place: row.place,
          occurredAt: row.occurredAt,
          isFavorite: row.isFavorite,
          toolId: row.toolId,
          payload: row.payload,
        },
        ...state.items,
      ].slice(0, 50),
    }));
  },

  remove: async (id) => {
    await deleteCalculation(id);
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
  },

  clear: async () => {
    await clearNonFavoriteCalculations();
    set((state) => ({ items: state.items.filter((item) => item.isFavorite) }));
  },

  removeMany: async (ids) => {
    await deleteCalculations(ids);
    const selected = new Set(ids);
    set((state) => ({ items: state.items.filter((item) => !selected.has(item.id)) }));
  },

  toggleFavorite: async (id) => {
    const current = get().items.find((item) => item.id === id);
    if (!current) return;
    const next = !current.isFavorite;
    await setCalculationFavorite(id, next);
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, isFavorite: next } : item,
      ),
    }));
  },
}));

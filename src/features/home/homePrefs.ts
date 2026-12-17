import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_SLOTS, TOOL_DEFS, toolDef } from './tools';

export const MAX_SLOTS = 8;
export const USAGE_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;
export const USAGE_THRESHOLD = 5;
const MAX_USAGE_ENTRIES = 100;

export const HOME_SECTIONS = [
  'quickCalc',
  'primaryTools',
  'allTools',
  'recent',
  'suggestion',
] as const;

export type HomeSection = (typeof HOME_SECTIONS)[number];

interface HomePrefsState {
  slots: string[];
  favorites: string[];
  hiddenSections: HomeSection[];
  usage: Record<string, number[]>;
  dismissedSuggestions: string[];
  addShortcut: (id: string) => void;
  removeShortcut: (id: string) => void;
  moveShortcut: (id: string, toIndex: number) => void;
  toggleFavorite: (id: string) => void;
  toggleSection: (section: HomeSection) => void;
  recordUsage: (id: string) => void;
  dismissSuggestion: (id: string) => void;
  acceptSuggestion: (id: string) => void;
  resetHome: () => void;
}

export const useHomePrefs = create<HomePrefsState>()(
  persist(
    (set) => ({
      slots: [...DEFAULT_SLOTS],
      favorites: [],
      hiddenSections: [],
      usage: {},
      dismissedSuggestions: [],

      addShortcut: (id) =>
        set((state) => {
          if (!toolDef(id) || state.slots.includes(id) || state.slots.length >= MAX_SLOTS) {
            return state;
          }
          return { slots: [...state.slots, id] };
        }),

      removeShortcut: (id) =>
        set((state) => ({ slots: state.slots.filter((slot) => slot !== id) })),

      moveShortcut: (id, toIndex) =>
        set((state) => {
          const from = state.slots.indexOf(id);
          if (from < 0) return state;
          const to = Math.max(0, Math.min(state.slots.length - 1, toIndex));
          if (from === to) return state;
          const next = [...state.slots];
          next.splice(from, 1);
          next.splice(to, 0, id);
          return { slots: next };
        }),

      toggleFavorite: (id) =>
        set((state) => {
          if (!toolDef(id)) return state;
          return state.favorites.includes(id)
            ? { favorites: state.favorites.filter((favorite) => favorite !== id) }
            : { favorites: [...state.favorites, id] };
        }),

      toggleSection: (section) =>
        set((state) => ({
          hiddenSections: state.hiddenSections.includes(section)
            ? state.hiddenSections.filter((item) => item !== section)
            : [...state.hiddenSections, section],
        })),

      recordUsage: (id) =>
        set((state) => {
          if (!toolDef(id)) return state;
          const now = Date.now();
          const entries = [...(state.usage[id] ?? []), now].slice(-MAX_USAGE_ENTRIES);
          return { usage: { ...state.usage, [id]: entries } };
        }),

      dismissSuggestion: (id) =>
        set((state) =>
          state.dismissedSuggestions.includes(id)
            ? state
            : { dismissedSuggestions: [...state.dismissedSuggestions, id] },
        ),

      acceptSuggestion: (id) =>
        set((state) => {
          if (!toolDef(id) || state.slots.includes(id) || state.slots.length >= MAX_SLOTS) {
            return state;
          }
          return {
            slots: [...state.slots, id],
            dismissedSuggestions: state.dismissedSuggestions.filter((item) => item !== id),
          };
        }),

      resetHome: () =>
        set({
          slots: [...DEFAULT_SLOTS],
          favorites: [],
          hiddenSections: [],
          usage: {},
          dismissedSuggestions: [],
        }),
    }),
    {
      name: 'slycalc.home',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        slots: state.slots,
        favorites: state.favorites,
        hiddenSections: state.hiddenSections,
        usage: state.usage,
        dismissedSuggestions: state.dismissedSuggestions,
      }),
    },
  ),
);

interface SuggestionSource {
  slots: string[];
  usage: Record<string, number[]>;
  dismissedSuggestions: string[];
  hiddenSections: HomeSection[];
}

/** HOME-006: ferramenta fora dos slots com ≥ 5 usos em 14 dias. */
export function suggestionFor(state: SuggestionSource, now = Date.now()): string | null {
  if (state.hiddenSections.includes('suggestion')) return null;
  if (state.slots.length >= MAX_SLOTS) return null;

  const cutoff = now - USAGE_WINDOW_MS;
  let best: { id: string; count: number } | null = null;

  for (const tool of TOOL_DEFS) {
    if (state.slots.includes(tool.id) || state.dismissedSuggestions.includes(tool.id)) continue;
    const count = (state.usage[tool.id] ?? []).filter((timestamp) => timestamp >= cutoff).length;
    if (count >= USAGE_THRESHOLD && (!best || count > best.count)) {
      best = { id: tool.id, count };
    }
  }

  return best?.id ?? null;
}

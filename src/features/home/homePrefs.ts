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

const VALID_SECTIONS = new Set<string>(HOME_SECTIONS);

function uniqueTools(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of value) {
    if (typeof id !== 'string' || seen.has(id) || !toolDef(id)) continue;
    seen.add(id);
    result.push(id);
    if (result.length >= MAX_SLOTS) break;
  }
  return result;
}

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
          return {
            slots: [...state.slots, id],
            favorites: state.favorites.includes(id) ? state.favorites : [...state.favorites, id],
          };
        }),

      removeShortcut: (id) =>
        set((state) => ({
          slots: state.slots.filter((slot) => slot !== id),
          favorites: state.favorites.filter((favorite) => favorite !== id),
        })),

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
          if (state.favorites.includes(id)) {
            return {
              favorites: state.favorites.filter((favorite) => favorite !== id),
              slots: state.slots.filter((slot) => slot !== id),
            };
          }

          const favorites = [...state.favorites, id];
          if (state.slots.includes(id)) return { favorites };

          const slots = [...state.slots];
          if (slots.length < MAX_SLOTS) {
            slots.push(id);
            return { favorites, slots };
          }

          // Home cheia: a nova favorita substitui o último atalho que ainda não era favorito.
          let target = -1;
          for (let index = slots.length - 1; index >= 0; index -= 1) {
            if (!state.favorites.includes(slots[index])) {
              target = index;
              break;
            }
          }
          if (target < 0) target = slots.length - 1;
          const removed = slots[target];
          slots[target] = id;
          return {
            favorites: state.favorites.includes(removed)
              ? favorites.filter((favorite) => favorite !== removed)
              : favorites,
            slots,
          };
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
            favorites: state.favorites.includes(id) ? state.favorites : [...state.favorites, id],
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
      // Instalações antigas guardavam favoritos separados dos atalhos: reconcilia
      // para que os favoritos persistidos também apareçam na Home.
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== 'object') return current;
        const raw = persisted as Partial<HomePrefsState>;
        const mergedSlots = Array.isArray(raw.slots)
          ? uniqueTools(raw.slots)
          : [...current.slots];
        const mergedFavorites: string[] = [];

        for (const id of uniqueTools(raw.favorites)) {
          if (mergedSlots.includes(id)) {
            mergedFavorites.push(id);
            continue;
          }
          if (mergedSlots.length < MAX_SLOTS) {
            mergedSlots.push(id);
            mergedFavorites.push(id);
            continue;
          }
          let target = -1;
          for (let index = mergedSlots.length - 1; index >= 0; index -= 1) {
            if (!mergedFavorites.includes(mergedSlots[index])) {
              target = index;
              break;
            }
          }
          if (target >= 0) {
            mergedSlots[target] = id;
            mergedFavorites.push(id);
          }
        }

        return {
          ...current,
          slots: mergedSlots,
          favorites: mergedFavorites,
          hiddenSections: Array.isArray(raw.hiddenSections)
            ? raw.hiddenSections.filter(
                (section): section is HomeSection =>
                  typeof section === 'string' && VALID_SECTIONS.has(section),
              )
            : current.hiddenSections,
          usage:
            raw.usage && typeof raw.usage === 'object' && !Array.isArray(raw.usage)
              ? raw.usage
              : current.usage,
          dismissedSuggestions: Array.isArray(raw.dismissedSuggestions)
            ? raw.dismissedSuggestions.filter(
                (id): id is string => typeof id === 'string' && Boolean(toolDef(id)),
              )
            : current.dismissedSuggestions,
        };
      },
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

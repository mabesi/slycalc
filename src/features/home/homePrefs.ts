import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { TOOL_DEFS, toolDef } from './tools';

/** As oito primeiras ferramentas da ordem aparecem nos botões da Home. */
export const MAX_HOME_TOOLS = 8;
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
const DEFAULT_ORDER = TOOL_DEFS.map((tool) => tool.id);

function normalizeOrder(value: unknown): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  if (Array.isArray(value)) {
    for (const id of value) {
      if (typeof id !== 'string' || seen.has(id) || !toolDef(id)) continue;
      seen.add(id);
      ordered.push(id);
    }
  }
  for (const id of DEFAULT_ORDER) {
    if (seen.has(id)) continue;
    seen.add(id);
    ordered.push(id);
  }
  return ordered;
}

interface HomePrefsState {
  order: string[];
  hiddenSections: HomeSection[];
  usage: Record<string, number[]>;
  dismissedSuggestions: string[];
  moveTool: (id: string, toIndex: number) => void;
  toggleSection: (section: HomeSection) => void;
  recordUsage: (id: string) => void;
  dismissSuggestion: (id: string) => void;
  acceptSuggestion: (id: string) => void;
  resetHome: () => void;
}

export const useHomePrefs = create<HomePrefsState>()(
  persist(
    (set) => ({
      order: [...DEFAULT_ORDER],
      hiddenSections: [],
      usage: {},
      dismissedSuggestions: [],

      moveTool: (id, toIndex) =>
        set((state) => {
          const from = state.order.indexOf(id);
          if (from < 0) return state;
          const to = Math.max(0, Math.min(state.order.length - 1, toIndex));
          if (from === to) return state;
          const next = [...state.order];
          next.splice(from, 1);
          next.splice(to, 0, id);
          return { order: next };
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
          if (!toolDef(id)) return state;
          const dismissedSuggestions = state.dismissedSuggestions.filter((item) => item !== id);
          const visible = state.order.slice(0, MAX_HOME_TOOLS);
          if (visible.includes(id)) return { dismissedSuggestions };
          const next = state.order.filter((item) => item !== id);
          next.splice(MAX_HOME_TOOLS - 1, 0, id);
          return { order: next, dismissedSuggestions };
        }),

      resetHome: () =>
        set({
          order: [...DEFAULT_ORDER],
          hiddenSections: [],
          usage: {},
          dismissedSuggestions: [],
        }),
    }),
    {
      name: 'slycalc.home',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        order: state.order,
        hiddenSections: state.hiddenSections,
        usage: state.usage,
        dismissedSuggestions: state.dismissedSuggestions,
      }),
      // Migra o formato antigo (slots + favoritos) para a ordem única de ferramentas.
      merge: (persisted, current) => {
        if (!persisted || typeof persisted !== 'object') return current;
        const raw = persisted as Partial<HomePrefsState> & {
          slots?: unknown;
          favorites?: unknown;
        };
        let orderSource: unknown = raw.order;
        if (!Array.isArray(raw.order)) {
          const legacy: unknown[] = [];
          if (Array.isArray(raw.slots)) legacy.push(...raw.slots);
          if (Array.isArray(raw.favorites)) legacy.push(...raw.favorites);
          orderSource = legacy;
        }

        return {
          ...current,
          order: normalizeOrder(orderSource),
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
  order: string[];
  usage: Record<string, number[]>;
  dismissedSuggestions: string[];
  hiddenSections: HomeSection[];
}

/** HOME-006: ferramenta fora dos 8 botões da Home com ≥ 5 usos em 14 dias. */
export function suggestionFor(state: SuggestionSource, now = Date.now()): string | null {
  if (state.hiddenSections.includes('suggestion')) return null;

  const cutoff = now - USAGE_WINDOW_MS;
  let best: { id: string; count: number } | null = null;

  for (const id of state.order.slice(MAX_HOME_TOOLS)) {
    if (state.dismissedSuggestions.includes(id)) continue;
    const count = (state.usage[id] ?? []).filter((timestamp) => timestamp >= cutoff).length;
    if (count >= USAGE_THRESHOLD && (!best || count > best.count)) {
      best = { id, count };
    }
  }

  return best?.id ?? null;
}

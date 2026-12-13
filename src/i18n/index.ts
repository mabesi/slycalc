import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Localization from 'expo-localization';
import { I18n } from 'i18n-js';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import en from './en';
import es from './es';
import pt from './pt';

export type Locale = 'pt' | 'en' | 'es';
export type LocalePreference = 'auto' | Locale;

export const LOCALE_LABELS: Record<Locale, string> = {
  pt: 'Português',
  en: 'English',
  es: 'Español',
};

export const LOCALE_FLAGS: Record<Locale, string> = {
  pt: '🇧🇷',
  en: '🇺🇸',
  es: '🇪🇸',
};

export const LOCALE_CODES: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
  es: 'es',
};

function nest(flat: Record<string, string>) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split('.');
    let node = out;
    for (let i = 0; i < parts.length - 1; i += 1) {
      const part = parts[i];
      if (typeof node[part] !== 'object' || node[part] === null) {
        node[part] = {};
      }
      node = node[part] as Record<string, unknown>;
    }
    node[parts[parts.length - 1]] = value;
  }
  return out;
}

const i18n = new I18n({ pt: nest(pt), en: nest(en), es: nest(es) });
i18n.enableFallback = true;
i18n.defaultLocale = 'pt';
i18n.locale = 'pt';

export function systemLocale(): Locale {
  const code = Localization.getLocales()[0]?.languageCode ?? 'en';
  if (code === 'pt') return 'pt';
  if (code === 'es') return 'es';
  return 'en';
}

export function localeDecimalSeparator(locale: Locale): ',' | '.' {
  return locale === 'en' ? '.' : ',';
}

export function resolveLocale(preference: LocalePreference): Locale {
  return preference === 'auto' ? systemLocale() : preference;
}

interface LocaleState {
  preference: LocalePreference;
  setPreference: (preference: LocalePreference) => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      preference: 'auto',
      setPreference: (preference) => set({ preference }),
    }),
    {
      name: 'slycalc:locale',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export function translate(key: string, options?: Record<string, unknown>): string {
  i18n.locale = resolveLocale(useLocaleStore.getState().preference);
  return i18n.t(key, options);
}

export { i18n };

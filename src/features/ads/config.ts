import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const CONFIGURED_URL = process.env.EXPO_PUBLIC_CONFIG_URL;

export const ADS_CONFIG_URL =
  CONFIGURED_URL && CONFIGURED_URL.startsWith('https://')
    ? CONFIGURED_URL
    : 'https://apps.mabesi.dev/appconfig.json';

const CACHE_KEY = 'slycalc.ads.config';
const TIMEOUT_MS = 5000;

interface CachedAdsConfig {
  realAds: boolean;
  fetchedAt: number;
}

interface AdsConfigState {
  realAds: boolean;
  loading: boolean;
  privacyOptionsRequired: boolean;
  setPrivacyOptionsRequired: (required: boolean) => void;
  hydrate: () => Promise<void>;
}

function readFlag(payload: unknown): boolean | null {
  if (!payload || typeof payload !== 'object') return null;
  const slycalc = (payload as Record<string, unknown>).slycalc;
  if (!slycalc || typeof slycalc !== 'object') return null;
  const flag = (slycalc as Record<string, unknown>).realAds;
  return typeof flag === 'boolean' ? flag : null;
}

async function readCache(): Promise<boolean | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedAdsConfig>;
    return typeof parsed.realAds === 'boolean' ? parsed.realAds : null;
  } catch {
    return null;
  }
}

async function writeCache(realAds: boolean): Promise<void> {
  try {
    const value: CachedAdsConfig = { realAds, fetchedAt: Date.now() };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(value));
  } catch {
    // Cache is best effort; a failure never affects the app.
  }
}

async function fetchRemoteFlag(): Promise<boolean | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(ADS_CONFIG_URL, { signal: controller.signal });
    if (!response.ok) return null;
    return readFlag(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export const useAdsConfig = create<AdsConfigState>((set) => ({
  realAds: false,
  loading: true,
  privacyOptionsRequired: false,
  setPrivacyOptionsRequired: (required) => set({ privacyOptionsRequired: required }),
  hydrate: async () => {
    const cached = await readCache();
    set({ realAds: cached ?? false });

    const remote = await fetchRemoteFlag();
    if (remote === null) {
      set({ realAds: cached ?? false, loading: false });
      return;
    }

    await writeCache(remote);
    set({ realAds: remote, loading: false });
  },
}));

export function adsEnabled(realAds: boolean): boolean {
  return realAds || __DEV__;
}

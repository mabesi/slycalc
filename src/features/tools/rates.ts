import AsyncStorage from '@react-native-async-storage/async-storage';

export const RATE_TTL = 12 * 60 * 60 * 1000;

export interface RateCache {
  base: string;
  rates: Record<string, number>;
  fetchedAt: number;
  quotedAt: number;
  source: string;
  methodology: string;
}

const PREFIX = 'slycalc:rates:';
const PRIMARY_API = 'https://open.er-api.com/v6/latest';
const FALLBACK_API = 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies';

export async function readCachedRates(base: string): Promise<RateCache | null> {
  try {
    const raw = await AsyncStorage.getItem(`${PREFIX}${base}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RateCache;
    if (!parsed || parsed.base !== base || typeof parsed.fetchedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

async function fetchPrimary(base: string): Promise<RateCache> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`${PRIMARY_API}/${encodeURIComponent(base)}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = (await response.json()) as {
      result?: string;
      rates?: Record<string, number>;
      time_last_update_unix?: number;
    };
    if (json.result !== 'success' || !json.rates) throw new Error('Invalid response');

    return {
      base,
      rates: json.rates,
      fetchedAt: Date.now(),
      quotedAt: json.time_last_update_unix ? json.time_last_update_unix * 1000 : Date.now(),
      source: 'open.er-api.com',
      methodology: 'taxa de referência diária (open.er-api.com)',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFallback(base: string): Promise<RateCache> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(`${FALLBACK_API}/${base.toLowerCase()}.json`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = (await response.json()) as {
      date?: string;
      [key: string]: unknown;
    };
    const table = json[base.toLowerCase()] as Record<string, unknown> | undefined;
    if (!table) throw new Error('Invalid response');

    const rates: Record<string, number> = {};
    for (const [code, value] of Object.entries(table)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        rates[code.toUpperCase()] = value;
      }
    }
    if (Object.keys(rates).length === 0) throw new Error('Empty rates');

    const quotedAt = json.date ? new Date(`${json.date}T12:00:00`).getTime() : Date.now();
    return {
      base,
      rates,
      fetchedAt: Date.now(),
      quotedAt: Number.isFinite(quotedAt) ? quotedAt : Date.now(),
      source: 'currency-api (jsDelivr)',
      methodology: 'tabela diária currency-api (jsDelivr)',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRates(base: string, targets: string[] = []): Promise<RateCache> {
  const errors: unknown[] = [];
  for (const provider of [fetchPrimary, fetchFallback]) {
    try {
      const cache = await provider(base);
      const missing = targets.filter((target) => typeof cache.rates[target] !== 'number');
      if (missing.length > 0) throw new Error(`Missing rate: ${missing.join(', ')}`);
      await AsyncStorage.setItem(`${PREFIX}${base}`, JSON.stringify(cache));
      return cache;
    } catch (error) {
      errors.push(error);
    }
  }
  throw errors[errors.length - 1] ?? new Error('No rate provider available');
}

export function isRateStale(cache: RateCache): boolean {
  return Date.now() - cache.fetchedAt > RATE_TTL;
}

import Constants from 'expo-constants';
import { sha256 } from 'js-sha256';

import { useLocaleStore, type LocalePreference } from '@/i18n';
import { listCalculations, type BackupCalculationRow } from '@/storage/history';
import { useCurrencyStore, type CurrencyPreference } from './currency';

export const BACKUP_SCHEMA = 1;
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;
const MAX_CALCULATIONS = 10000;
const MAX_TEXT = 500;
const MAX_PLACE = 300;
const MAX_DEPTH = 32;
const MAX_PAYLOAD = 20000;

export interface BackupOptions {
  history: boolean;
  favorites: boolean;
  preferences: boolean;
}

export const FULL_BACKUP: BackupOptions = {
  history: true,
  favorites: true,
  preferences: true,
};

export interface BackupFile {
  app: 'slycalc';
  schemaVersion: number;
  exportedAt: string;
  version: string;
  checksum: string;
  data: {
    calculations: BackupCalculationRow[];
    preferences: {
      locale: LocalePreference;
      currency: CurrencyPreference;
    } | null;
  };
}

const LOCALES: LocalePreference[] = ['auto', 'pt', 'en', 'es'];
const CURRENCIES: CurrencyPreference[] = ['auto', 'BRL', 'USD', 'EUR', 'GBP'];

function canonicalize(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) throw new Error('Backup too deep');
  if (Array.isArray(value)) return value.map((item) => canonicalize(item, depth + 1));
  if (value && typeof value === 'object') {
    const source = value as Record<string, unknown>;
    return Object.keys(source)
      .sort()
      .reduce<Record<string, unknown>>((result, key) => {
        result[key] = canonicalize(source[key], depth + 1);
        return result;
      }, {});
  }
  return value;
}

export function backupChecksum(value: unknown): string {
  return `sha256:${sha256(JSON.stringify(canonicalize(value)))}`;
}

export async function buildBackup(
  options: BackupOptions = FULL_BACKUP,
): Promise<BackupFile> {
  const rows = options.history || options.favorites ? await listCalculations(10000) : [];
  const selected = options.history
    ? rows
    : options.favorites
      ? rows.filter((row) => row.isFavorite)
      : [];

  const data = {
    calculations: selected.map((row) => ({
      expression: row.expression,
      result: row.result,
      createdAt: row.createdAt,
      place: row.place,
      occurredAt: row.occurredAt,
      isFavorite: options.favorites ? row.isFavorite : false,
      toolId: row.toolId,
      payload: row.payload,
    })),
    preferences: options.preferences
      ? {
          locale: useLocaleStore.getState().preference,
          currency: useCurrencyStore.getState().currency,
        }
      : null,
  };

  return {
    app: 'slycalc',
    schemaVersion: BACKUP_SCHEMA,
    exportedAt: new Date().toISOString(),
    version: Constants.expoConfig?.version ?? '1.0.0',
    checksum: backupChecksum(data),
    data,
  };
}

function parseCalculation(value: unknown): BackupCalculationRow {
  if (!value || typeof value !== 'object') throw new Error('Invalid calculation');
  const row = value as Record<string, unknown>;
  if (typeof row.expression !== 'string' || typeof row.result !== 'string') {
    throw new Error('Invalid calculation');
  }
  if (typeof row.createdAt !== 'number' || !Number.isFinite(row.createdAt)) {
    throw new Error('Invalid calculation date');
  }
  if (row.expression.length > MAX_TEXT || row.result.length > MAX_TEXT) {
    throw new Error('Calculation too large');
  }
  if (typeof row.place === 'string' && row.place.length > MAX_PLACE) {
    throw new Error('Place too large');
  }
  if (typeof row.payload === 'string' && row.payload.length > MAX_PAYLOAD) {
    throw new Error('Payload too large');
  }
  return {
    expression: row.expression,
    result: row.result,
    createdAt: row.createdAt,
    place: typeof row.place === 'string' ? row.place : null,
    occurredAt:
      typeof row.occurredAt === 'number' && Number.isFinite(row.occurredAt)
        ? row.occurredAt
        : null,
    isFavorite: row.isFavorite === true,
    toolId: typeof row.toolId === 'string' ? row.toolId : null,
    payload: typeof row.payload === 'string' ? row.payload : null,
  };
}

export function parseBackup(text: string): BackupFile {
  if (text.length > MAX_BACKUP_BYTES) throw new Error('Backup too large');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON');
  }

  if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup');
  const file = parsed as Record<string, unknown>;
  if (file.app !== 'slycalc') throw new Error('Invalid app');
  if (file.schemaVersion !== BACKUP_SCHEMA) throw new Error('Unsupported schema');
  if (!file.data || typeof file.data !== 'object') throw new Error('Missing data');

  const data = file.data as Record<string, unknown>;
  if (!Array.isArray(data.calculations)) throw new Error('Missing calculations');
  if (data.calculations.length > MAX_CALCULATIONS) throw new Error('Backup too large');
  if (typeof file.checksum !== 'string' || file.checksum !== backupChecksum(data)) {
    throw new Error('Invalid checksum');
  }
  const calculations = data.calculations.map(parseCalculation);

  let preferences: BackupFile['data']['preferences'] = null;
  if (data.preferences && typeof data.preferences === 'object') {
    const prefs = data.preferences as Record<string, unknown>;
    const locale = LOCALES.includes(prefs.locale as LocalePreference)
      ? (prefs.locale as LocalePreference)
      : 'auto';
    const currency = CURRENCIES.includes(prefs.currency as CurrencyPreference)
      ? (prefs.currency as CurrencyPreference)
      : 'auto';
    preferences = { locale, currency };
  }

  return {
    app: 'slycalc',
    schemaVersion: BACKUP_SCHEMA,
    exportedAt: typeof file.exportedAt === 'string' ? file.exportedAt : '',
    version: typeof file.version === 'string' ? file.version : '',
    checksum: file.checksum,
    data: { calculations, preferences },
  };
}

export function restorePreferences(backup: BackupFile): void {
  const preferences = backup.data.preferences;
  if (!preferences) return;
  useLocaleStore.getState().setPreference(preferences.locale);
  useCurrencyStore.getState().setCurrency(preferences.currency);
}

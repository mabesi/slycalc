import type Decimal from 'decimal.js';

import { formatDecimal, Numeric } from '@/core/math';
import type { Locale } from '@/i18n';
import { useCurrencyStore, type CurrencyCode } from '@/features/settings/currency';

interface CurrencyStyle {
  symbol: string;
  prefix: boolean;
}

const CURRENCY: Record<CurrencyCode, CurrencyStyle> = {
  BRL: { symbol: 'R$', prefix: true },
  USD: { symbol: '$', prefix: true },
  EUR: { symbol: '€', prefix: false },
  GBP: { symbol: '£', prefix: true },
};

const DEFAULT_CURRENCY: Record<Locale, CurrencyCode> = {
  pt: 'BRL',
  en: 'USD',
  es: 'EUR',
};

export function resolveCurrency(locale: Locale): CurrencyCode {
  const preference = useCurrencyStore.getState().currency;
  return preference === 'auto' ? DEFAULT_CURRENCY[locale] : preference;
}

export function currencySymbol(locale: Locale, currency?: CurrencyCode): string {
  return CURRENCY[currency ?? resolveCurrency(locale)].symbol;
}

export function localeSeparator(locale: Locale): ',' | '.' {
  return locale === 'en' ? '.' : ',';
}

/** Dinheiro na moeda ativa: R$ 1.234,56 · $1,234.56 · 1.234,56 € · £1,234.56 */
export function formatMoney(
  value: string | Decimal,
  locale: Locale,
  currency?: CurrencyCode,
): string {
  const text = formatDecimal(new Numeric(value.toString()), {
    decimalSeparator: localeSeparator(locale),
    decimals: 2,
  });
  const { symbol, prefix } = CURRENCY[currency ?? resolveCurrency(locale)];
  return prefix ? `${symbol} ${text}` : `${text} ${symbol}`;
}

/** Número de unidade sem zeros à direita (até `decimals` casas). */
export function formatNumber(
  value: string | Decimal,
  locale: Locale,
  decimals = 6,
): string {
  return formatDecimal(new Numeric(value.toString()), {
    decimalSeparator: localeSeparator(locale),
    decimals,
    trim: true,
  });
}

/** Percentual sem zeros à direita; `signed` acrescenta + quando positivo. */
export function formatPercent(value: string | Decimal, locale: Locale, signed = false): string {
  const number = new Numeric(value.toString());
  const text = formatDecimal(number, {
    decimalSeparator: localeSeparator(locale),
    decimals: 2,
    trim: true,
  }).replace('-', '−');
  const sign = signed && number.isPositive() ? '+' : '';
  return `${sign}${text}%`;
}

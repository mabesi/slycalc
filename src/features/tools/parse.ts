import type Decimal from 'decimal.js';

import { Numeric } from '@/core/math';

/**
 * Converte o texto digitado no teclado do idioma para número canônico.
 *
 * Aceita o separador do idioma como decimal e o outro como agrupamento.
 * Quando só há um separador "estrangeiro", decide pelo tamanho do grupo:
 * "12.90" vira 12,90 (2 casas), "1.234" vira 1234 (3 casas).
 */
export function parseAmount(text: string, separator: ',' | '.'): Decimal | null {
  const cleaned = text.trim().replace(/\s/g, '').replace(/[^\d.,-]/g, '');
  if (cleaned.length === 0) return null;

  const grouping = separator === ',' ? '.' : ',';
  let normalized = cleaned;

  const hasDecimal = normalized.includes(separator);
  const hasGrouping = normalized.includes(grouping);

  if (hasDecimal && hasGrouping) {
    // O último separador encontrado é o decimal; o outro é agrupamento.
    const decimalIndex = normalized.lastIndexOf(separator);
    const groupingIndex = normalized.lastIndexOf(grouping);
    const decimal = decimalIndex > groupingIndex ? separator : grouping;
    const other = decimal === separator ? grouping : separator;
    normalized = normalized.split(other).join('').replace(decimal, '.');
  } else if (hasDecimal) {
    const occurrences = normalized.split(separator).length - 1;
    normalized =
      occurrences > 1
        ? normalized.split(separator).join('')
        : normalized.replace(separator, '.');
  } else if (hasGrouping) {
    const occurrences = normalized.split(grouping).length - 1;
    const lastGroup = normalized.slice(normalized.lastIndexOf(grouping) + 1);
    const isGrouping = occurrences > 1 || lastGroup.length === 3;
    normalized = isGrouping ? normalized.split(grouping).join('') : normalized.replace(grouping, '.');
  }

  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;

  const value = new Numeric(normalized);
  return value.isFinite() ? value : null;
}

/** Valor positivo estrito: usado em preço, quantidade, percentual e base. */
export function parsePositive(text: string, separator: ',' | '.'): Decimal | null {
  const value = parseAmount(text, separator);
  if (!value || value.isNegative() || value.isZero()) return null;
  return value;
}

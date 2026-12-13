import type Decimal from 'decimal.js';

export interface FormatOptions {
  decimalSeparator?: ',' | '.';
  /** Casas decimais exibidas. Padrão: 2. */
  decimals?: number;
  /** Remove zeros à direita (ex.: 12,50 → 12,5). */
  trim?: boolean;
}

export function formatDecimal(value: Decimal, options: FormatOptions = {}): string {
  const separator = options.decimalSeparator ?? ',';
  const decimals = options.decimals ?? 2;
  const group = separator === ',' ? '.' : ',';

  let text = value.toFixed(decimals); // arredondamento do contexto (HALF_UP)
  if (options.trim) {
    text = text.replace(/0+$/, '').replace(/\.$/, '');
  }

  const negative = text.startsWith('-');
  if (negative) text = text.slice(1);

  const [intPart, fracPart] = text.split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, group);

  const result = fracPart ? `${grouped}${separator}${fracPart}` : grouped;
  return negative ? `-${result}` : result;
}

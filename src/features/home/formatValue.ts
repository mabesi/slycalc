import { formatDecimal, Numeric } from '@/core/math';

/**
 * Formata o valor canônico do histórico com o separador do idioma atual.
 * Registros antigos já formatados (com vírgula) são devolvidos como estão.
 */
export function formatValue(value: string, separator: ',' | '.'): string {
  if (value.includes(',')) return value;
  try {
    return formatDecimal(new Numeric(value), { decimalSeparator: separator, decimals: 2 });
  } catch {
    return value;
  }
}

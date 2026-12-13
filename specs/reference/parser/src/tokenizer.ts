import { CalcError } from './errors.ts';
import type { Token } from './tokens.ts';

export interface TokenizeOptions {
  /** Separador decimal da localização do usuário. */
  decimalSeparator?: ',' | '.';
}

const isDigit = (ch: string) => ch >= '0' && ch <= '9';
const isNumberChar = (ch: string) => isDigit(ch) || ch === ',' || ch === '.';
const isSpace = (ch: string) => ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r';

const OPERATORS: Record<string, string> = {
  '+': '+',
  '-': '-',
  '−': '-', // menos unicode
  '–': '-', // en dash
  '*': '*',
  '×': '*',
  '/': '/',
  '÷': '/',
  '^': '^',
};

/**
 * Converte o texto de um número para forma canônica com ponto decimal.
 *
 * Regras:
 * - Se o separador decimal da localização aparece, ele é o decimal.
 * - Se apenas o separador de milhar aparece e o agrupamento é válido, ele é milhar.
 * - Se apenas o separador de milhar aparece em posição inválida, ele é aceito como decimal
 *   (tolerância para quem digita com o separador da outra localização).
 */
export function normalizeNumber(raw: string, decimalSeparator: ',' | '.'): string {
  const decimal = decimalSeparator;
  const group = decimal === ',' ? '.' : ',';
  const hasDecimal = raw.includes(decimal);
  const hasGroup = raw.includes(group);

  const onlyDigits = (s: string) => s.length > 0 && [...s].every(isDigit);

  if (hasDecimal && hasGroup) {
    const parts = raw.split(decimal);
    if (parts.length !== 2) throw new CalcError('MALFORMED');
    const [intPart, fracPart] = parts;
    if (fracPart.includes(group) || !onlyDigits(fracPart)) throw new CalcError('MALFORMED');
    const intDigits = intPart.split(group).join('');
    if (!onlyDigits(intDigits)) throw new CalcError('MALFORMED');
    const groups = intPart.split(group);
    if (groups.length > 1) {
      if (groups[0].length < 1 || groups[0].length > 3) throw new CalcError('MALFORMED');
      if (!groups.slice(1).every((g) => g.length === 3)) throw new CalcError('MALFORMED');
    }
    return `${intDigits}.${fracPart}`;
  }

  if (hasDecimal) {
    const parts = raw.split(decimal);
    if (parts.length !== 2) throw new CalcError('MALFORMED');
    const [intPart, fracPart] = parts;
    if (!onlyDigits(fracPart)) throw new CalcError('MALFORMED');
    if (intPart.length > 0 && !onlyDigits(intPart)) throw new CalcError('MALFORMED');
    return `${intPart.length ? intPart : '0'}.${fracPart}`;
  }

  if (hasGroup) {
    const parts = raw.split(group);
    const validGrouping =
      parts.length > 1 &&
      parts[0].length >= 1 &&
      parts[0].length <= 3 &&
      parts.slice(1).every((g) => g.length === 3);
    if (validGrouping) return parts.join('');
    // tolerância: separador da outra localização usado como decimal
    if (parts.length === 2 && onlyDigits(parts[0]) && onlyDigits(parts[1])) {
      return `${parts[0] || '0'}.${parts[1]}`;
    }
    throw new CalcError('MALFORMED');
  }

  if (!onlyDigits(raw)) throw new CalcError('MALFORMED');
  return raw;
}

export function tokenize(input: string, options: TokenizeOptions = {}): Token[] {
  const decimalSeparator = options.decimalSeparator ?? ',';
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (isSpace(ch)) {
      i += 1;
      continue;
    }

    if (isNumberChar(ch)) {
      const start = i;
      while (i < input.length && isNumberChar(input[i])) i += 1;
      const raw = input.slice(start, i);
      let value: string;
      try {
        value = normalizeNumber(raw, decimalSeparator);
      } catch {
        throw new CalcError('MALFORMED', start);
      }
      tokens.push({ type: 'number', value, start, end: i });
      continue;
    }

    if (ch === '(' || ch === ')') {
      tokens.push({ type: ch === '(' ? 'lparen' : 'rparen', value: ch, start: i, end: i + 1 });
      i += 1;
      continue;
    }

    if (ch === '%') {
      tokens.push({ type: 'percent', value: ch, start: i, end: i + 1 });
      i += 1;
      continue;
    }

    if (ch === '√') {
      tokens.push({ type: 'sqrt', value: ch, start: i, end: i + 1 });
      i += 1;
      continue;
    }

    const op = OPERATORS[ch];
    if (op) {
      tokens.push({ type: 'operator', value: op, start: i, end: i + 1 });
      i += 1;
      continue;
    }

    throw new CalcError('MALFORMED', i);
  }

  tokens.push({ type: 'eof', value: '', start: input.length, end: input.length });
  return tokens;
}

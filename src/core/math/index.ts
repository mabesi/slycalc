import { CalcError, ERROR_MESSAGES } from './errors';
import type { CalcErrorCode } from './errors';
import { tokenize } from './tokenizer';
import type { TokenizeOptions } from './tokenizer';
import { parse } from './parser';
import { evaluateNode } from './evaluator';
import { formatDecimal } from './format';

export interface EvaluateOptions extends TokenizeOptions {
  decimals?: number;
  trim?: boolean;
}

export type EvaluateResult =
  | { ok: true; value: string; display: string }
  | { ok: false; code: CalcErrorCode; position: number; message: string };

/**
 * Lê uma expressão, resolve e devolve o valor canônico e o texto formatado.
 * Nunca lança: erros de domínio viram resultado tipado.
 */
export function evaluateExpression(input: string, options: EvaluateOptions = {}): EvaluateResult {
  try {
    const trimmed = input.trim();
    if (trimmed.length === 0) {
      throw new CalcError('MALFORMED', 0);
    }
    const tokens = tokenize(input, options);
    const ast = parse(tokens);
    const value = evaluateNode(ast);
    return {
      ok: true,
      value: value.toString(),
      display: formatDecimal(value, {
        decimalSeparator: options.decimalSeparator ?? ',',
        decimals: options.decimals ?? 2,
        trim: options.trim ?? false,
      }),
    };
  } catch (error) {
    if (error instanceof CalcError) {
      return {
        ok: false,
        code: error.code,
        position: error.position,
        message: error.message || ERROR_MESSAGES[error.code],
      };
    }
    return {
      ok: false,
      code: 'MALFORMED',
      position: -1,
      message: ERROR_MESSAGES.MALFORMED,
    };
  }
}

export { CalcError, ERROR_MESSAGES } from './errors';
export { tokenize, normalizeNumber } from './tokenizer';
export { parse } from './parser';
export { evaluateNode, Numeric } from './evaluator';
export { formatDecimal } from './format';
export type { CalcErrorCode } from './errors';
export type { Token } from './tokens';
export type { Node, BinaryOperator } from './ast';

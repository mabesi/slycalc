import Decimal from 'decimal.js';
import { CalcError } from './errors.ts';
import type { Node } from './ast.ts';

/** Contexto numérico do motor: 28 dígitos, arredondamento comercial. */
export const Numeric = Decimal.clone({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export type DecimalValue = Decimal;

const ZERO = new Numeric(0);

function checkFinite(value: DecimalValue, position: number): DecimalValue {
  if (!value.isFinite()) {
    throw new CalcError('OVERFLOW', position);
  }
  return value;
}

/**
 * Avalia a árvore.
 *
 * Semântica do `%`:
 * - isolado:      B%        = B / 100
 * - soma:         A + B%    = A + A × B / 100
 * - subtração:    A − B%    = A − A × B / 100
 * - multiplicação:A × B%    = A × B / 100
 * - divisão:      A ÷ B%    = A ÷ (B / 100)
 * - potência:     A ^ B%    = A ^ (B / 100)
 *
 * A regra contextual usa o valor já avaliado à esquerda, então
 * encadeamentos funcionam: 200+10%+10% = 242.
 */
export function evaluateNode(node: Node): DecimalValue {
  switch (node.kind) {
    case 'number':
      return new Numeric(node.value);

    case 'percent':
      return checkFinite(evaluateNode(node.operand).div(100), -1);

    case 'unary': {
      const value = evaluateNode(node.operand);
      if (node.op === '-') return value.neg();
      if (node.op === '+') return value;
      // sqrt
      if (value.isNegative()) {
        throw new CalcError('DOMAIN', -1);
      }
      return checkFinite(value.sqrt(), -1);
    }

    case 'binary': {
      const left = evaluateNode(node.left);

      if (node.right.kind === 'percent') {
        const p = evaluateNode(node.right.operand).div(100);
        switch (node.op) {
          case '+':
            return checkFinite(left.plus(left.times(p)), -1);
          case '-':
            return checkFinite(left.minus(left.times(p)), -1);
          case '*':
            return checkFinite(left.times(p), -1);
          case '/':
            if (p.isZero()) throw new CalcError('DIV_ZERO', -1);
            return checkFinite(left.div(p), -1);
          case '^':
            return power(left, p);
        }
      }

      const right = evaluateNode(node.right);
      switch (node.op) {
        case '+':
          return checkFinite(left.plus(right), -1);
        case '-':
          return checkFinite(left.minus(right), -1);
        case '*':
          return checkFinite(left.times(right), -1);
        case '/':
          if (right.isZero()) throw new CalcError('DIV_ZERO', -1);
          return checkFinite(left.div(right), -1);
        case '^':
          return power(left, right);
      }
    }
  }
}

const MAX_RESULT_DIGITS = 10_000;

function power(base: DecimalValue, exponent: DecimalValue): DecimalValue {
  if (base.isZero() && exponent.isNegative()) {
    throw new CalcError('DIV_ZERO', -1);
  }
  if (base.isNegative() && !exponent.isInteger()) {
    throw new CalcError('DOMAIN', -1);
  }

  // Guarda contra explosão de memória: estima os dígitos do resultado
  // antes de calcular. 9^9^9 teria ~370 milhões de dígitos.
  if (!base.isZero() && !base.abs().eq(1)) {
    const estimatedDigits = exponent.times(base.abs().log());
    if (estimatedDigits.gt(MAX_RESULT_DIGITS)) {
      throw new CalcError('OVERFLOW', -1);
    }
  }

  return checkFinite(base.pow(exponent), -1);
}

export { ZERO };

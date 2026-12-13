import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { evaluateExpression } from '@/core/math';
import { useCalcBridge } from './bridge';
import { useHistoryStore } from './historyStore';

const OPERATORS = ['+', '-', '*', '/'] as const;
type Operator = (typeof OPERATORS)[number];

const isOperator = (char: string): char is Operator =>
  (OPERATORS as readonly string[]).includes(char);

const DISPLAY: Record<string, string> = {
  '*': '×',
  '/': '÷',
  '-': '−',
};

export function displayExpression(expression: string): string {
  return expression
    .split('')
    .map((char) => DISPLAY[char] ?? char)
    .join('')
    .replace(/(\d),(?=\d)/g, '$1,');
}

export function useCalculator(separator: ',' | '.') {
  const [expression, setExpression] = useState('');
  const lastValid = useRef('0');
  const addRecent = useHistoryStore((state) => state.add);
  const pending = useCalcBridge((state) => state.pending);
  const setPending = useCalcBridge((state) => state.setPending);

  useEffect(() => {
    if (pending !== null) {
      setExpression(pending);
      setPending(null);
    }
  }, [pending, setPending]);

  const evaluation = useMemo(
    () => (expression.length === 0 ? null : evaluateExpression(expression, { decimalSeparator: separator })),
    [expression],
  );

  if (evaluation?.ok) {
    lastValid.current = evaluation.display;
  }

  const display = evaluation?.ok ? evaluation.display : lastValid.current;
  const error = evaluation && !evaluation.ok && evaluation.code !== 'MALFORMED' ? evaluation.code : null;

  const press = useCallback((key: string) => {
    if (key === 'C') {
      lastValid.current = '0';
      setExpression('');
      return;
    }
    if (key === '⌫') {
      setExpression((prev) => prev.slice(0, -1));
      return;
    }
    if (key === '=') {
      setExpression((prev) => {
        if (!prev) return prev;
        const result = evaluateExpression(prev, { decimalSeparator: separator });
        if (result.ok) {
          void addRecent({ value: result.value, label: displayExpression(prev) }).catch(() => undefined);
        }
        return prev;
      });
      return;
    }

    const char =
      key === 'sep' ? separator : key === '×' ? '*' : key === '÷' ? '/' : key === '−' ? '-' : key;
    setExpression((prev) => {
      if (isOperator(char)) {
        if (!prev) return char === '-' ? '-' : prev;
        if (isOperator(prev.slice(-1))) return prev.slice(0, -1) + char;
        return prev + char;
      }
      if (char === separator) {
        const current = prev.split(/[+\-*/%]/).pop() ?? '';
        if (current.includes(separator)) return prev;
        return current === '' ? `${prev}0${separator}` : `${prev}${separator}`;
      }
      const current = prev.split(/[+\-*/%]/).pop() ?? '';
      if (current === '0') return prev.slice(0, -1) + char;
      return prev + char;
    });
  }, [addRecent, separator]);

  return {
    expression,
    displayExpression: displayExpression(expression),
    display,
    error,
    value: evaluation?.ok ? evaluation.value : null,
    setExpression,
    press,
  };
}

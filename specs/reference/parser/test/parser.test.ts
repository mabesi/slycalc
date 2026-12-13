import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { evaluateExpression, formatDecimal, Numeric, normalizeNumber } from '../src/index.ts';

interface Vector {
  input: string;
  expected?: string;
  error?: string;
  options?: { decimalSeparator?: ',' | '.' };
  note?: string;
}

const vectors: Vector[] = JSON.parse(
  readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'),
);

test('vetores de ouro', () => {
  for (const vector of vectors) {
    const result = evaluateExpression(vector.input, vector.options ?? {});
    if (vector.expected !== undefined) {
      assert.equal(
        result.ok,
        true,
        `"${vector.input}" deveria resolver, veio ${result.ok ? '' : result.code}`,
      );
      if (result.ok) {
        assert.equal(result.value, vector.expected, `"${vector.input}"`);
      }
    } else {
      assert.equal(result.ok, false, `"${vector.input}" deveria falhar`);
      if (!result.ok) {
        assert.equal(result.code, vector.error, `"${vector.input}"`);
      }
    }
  }
});

test('formatação pt-BR', () => {
  const value = new Numeric('1234.5');
  assert.equal(formatDecimal(value, { decimalSeparator: ',', decimals: 2 }), '1.234,50');
  assert.equal(formatDecimal(value, { decimalSeparator: ',', decimals: 0 }), '1.235');
});

test('formatação en-US', () => {
  const value = new Numeric('1234.5');
  assert.equal(formatDecimal(value, { decimalSeparator: '.', decimals: 2 }), '1,234.50');
});

test('0,1 + 0,2 exibe 0,30 sem erro binário', () => {
  const result = evaluateExpression('0,1+0,2', { decimals: 2 });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.display, '0,30');
    assert.equal(result.value, '0.3');
  }
});

test('normalização de número', () => {
  assert.equal(normalizeNumber('1.000', ','), '1000');
  assert.equal(normalizeNumber('1.000', '.'), '1.000');
  assert.equal(normalizeNumber('1,5', ','), '1.5');
  assert.equal(normalizeNumber('1,5', '.'), '1.5');
  assert.equal(normalizeNumber(',5', ','), '0.5');
});

test('percentual em potência usa valor simples', () => {
  const result = evaluateExpression('2^10%', { decimals: 10 });
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.ok(Math.abs(Number(result.value) - Math.pow(2, 0.1)) < 1e-9);
  }
});

test('encadeamento de divisão com percentual', () => {
  const result = evaluateExpression('100/50%');
  assert.equal(result.ok, true);
  if (result.ok) assert.equal(result.value, '200');
});

test('resultado grande não estoura silenciosamente', () => {
  const result = evaluateExpression('9^9^9');
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.code, 'OVERFLOW');
});

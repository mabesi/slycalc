import { evaluateExpression } from './index.ts';

const cases: Array<{ input: string; options?: { decimalSeparator?: ',' | '.' }; decimals?: number }> = [
  { input: '2+3*2' },
  { input: '200+10%' },
  { input: '200-10%' },
  { input: '200*10%' },
  { input: '200+10%+10%' },
  { input: '0,1+0,2', decimals: 2 },
  { input: '1.000,50+2' },
  { input: '1,000.50+2', options: { decimalSeparator: '.' } },
  { input: '√(9+7)' },
  { input: '-2^2' },
  { input: '2^3^2' },
  { input: '1÷0' },
  { input: '(2+3' },
  { input: '10%%' },
  { input: '9^9^9' },
];

const pad = (s: string, n: number) => s + ' '.repeat(Math.max(0, n - s.length));

console.log(pad('expressão', 24), pad('resultado', 18), 'status');
console.log('-'.repeat(56));
for (const item of cases) {
  const result = evaluateExpression(item.input, {
    ...(item.options ?? {}),
    decimals: item.decimals ?? 2,
  });
  if (result.ok) {
    console.log(pad(item.input, 24), pad(result.display, 18), 'ok');
  } else {
    console.log(pad(item.input, 24), pad('—', 18), result.code);
  }
}

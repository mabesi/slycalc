import { evaluateNode, formatDecimal, parse, tokenize } from '@/core/math';

const SYMBOLS: Record<string, string> = { '+': '+', '-': '−', '*': '×', '/': '÷', '^': '^' };

/**
 * Produz a lista de passos de uma expressão, em ordem de execução.
 * O valor final vem do mesmo avaliador — os passos são só a explicação.
 */
export function explainExpression(expression: string, separator: ',' | '.'): string[] {
  const tokens = tokenize(expression, { decimalSeparator: separator });
  const ast = parse(tokens);
  const steps: string[] = [];

  const fmt = (value: ReturnType<typeof evaluateNode>) =>
    formatDecimal(value, { decimalSeparator: separator, decimals: 2, trim: true });

  const valueOf = (node: Parameters<typeof evaluateNode>[0]) => evaluateNode(node);

  const walk = (node: Parameters<typeof evaluateNode>[0]) => {
    switch (node.kind) {
      case 'number':
        return;
      case 'percent':
        walk(node.operand);
        steps.push(`${fmt(valueOf(node.operand))}% = ${fmt(valueOf(node))}`);
        return;
      case 'unary':
        walk(node.operand);
        if (node.op === 'sqrt') {
          steps.push(`√${fmt(valueOf(node.operand))} = ${fmt(valueOf(node))}`);
        } else if (node.op === '-') {
          steps.push(`−(${fmt(valueOf(node.operand))}) = ${fmt(valueOf(node))}`);
        }
        return;
      case 'binary': {
        walk(node.left);
        if (node.right.kind !== 'percent') {
          walk(node.right);
        }
        const left = fmt(valueOf(node.left));
        const result = fmt(valueOf(node));
        const symbol = SYMBOLS[node.op];

        if (node.right.kind === 'percent' && (node.op === '+' || node.op === '-')) {
          const percent = fmt(valueOf(node.right.operand));
          steps.push(`${left} ${symbol} ${percent}% de ${left} = ${result}`);
        } else {
          steps.push(`${left} ${symbol} ${fmt(valueOf(node.right))} = ${result}`);
        }
        return;
      }
    }
  };

  walk(ast);
  return steps;
}

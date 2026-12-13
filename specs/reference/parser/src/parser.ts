import { CalcError } from './errors.ts';
import type { Node } from './ast.ts';
import type { Token } from './tokens.ts';

/**
 * Gramática (recursive descent, sem eval):
 *
 *   expression := term (("+" | "-") term)*
 *   term       := unary (("*" | "/") unary)*
 *   unary      := ("-" | "+") unary | power
 *   power      := postfix ("^" unary)?
 *   postfix    := primary ("%")*
 *   primary    := number | "(" expression ")" | "√" unary
 *
 * Precedência, do menor para o maior:
 *   + -  <  * /  <  unário - + √  <  ^  <  %
 *
 * `^` é associativo à direita: 2^3^2 = 512.
 * `-2^2` = -4 porque o menos unário envolve a potência.
 * `√` liga ao unário seguinte: √9+1 = 4.
 */
class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parse(): Node {
    const node = this.expression();
    const leftover = this.peek();
    if (leftover.type === 'rparen') {
      throw new CalcError('UNBALANCED_PAREN', leftover.start);
    }
    if (leftover.type !== 'eof') {
      throw new CalcError('MALFORMED', leftover.start);
    }
    return node;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private next(): Token {
    return this.tokens[this.pos++];
  }

  private matchOperator(...ops: string[]): Token | null {
    const token = this.peek();
    if (token.type === 'operator' && ops.includes(token.value)) {
      this.pos += 1;
      return token;
    }
    return null;
  }

  private expression(): Node {
    let left = this.term();
    for (;;) {
      const op = this.matchOperator('+', '-');
      if (!op) return left;
      const right = this.term();
      left = { kind: 'binary', op: op.value as '+' | '-', left, right };
    }
  }

  private term(): Node {
    let left = this.unary();
    for (;;) {
      const op = this.matchOperator('*', '/');
      if (!op) return left;
      const right = this.unary();
      left = { kind: 'binary', op: op.value as '*' | '/', left, right };
    }
  }

  private unary(): Node {
    const token = this.peek();
    if (token.type === 'operator' && (token.value === '-' || token.value === '+')) {
      this.pos += 1;
      return { kind: 'unary', op: token.value as '-' | '+', operand: this.unary() };
    }
    if (token.type === 'sqrt') {
      this.pos += 1;
      return { kind: 'unary', op: 'sqrt', operand: this.unary() };
    }
    return this.power();
  }

  private power(): Node {
    const base = this.postfix();
    const op = this.matchOperator('^');
    if (!op) return base;
    const exponent = this.unary();
    return { kind: 'binary', op: '^', left: base, right: exponent };
  }

  private postfix(): Node {
    let node = this.primary();
    for (;;) {
      const token = this.peek();
      if (token.type !== 'percent') return node;
      this.pos += 1;
      node = { kind: 'percent', operand: node };
    }
  }

  private primary(): Node {
    const token = this.next();

    if (token.type === 'number') {
      return { kind: 'number', value: token.value };
    }

    if (token.type === 'lparen') {
      if (this.peek().type === 'rparen') {
        throw new CalcError('MALFORMED', this.peek().start);
      }
      const inner = this.expression();
      const close = this.peek();
      if (close.type === 'eof') {
        throw new CalcError('UNBALANCED_PAREN', token.start);
      }
      if (close.type !== 'rparen') {
        throw new CalcError('MALFORMED', close.start);
      }
      this.pos += 1;
      return inner;
    }

    if (token.type === 'rparen') {
      throw new CalcError('UNBALANCED_PAREN', token.start);
    }

    if (token.type === 'operator' || token.type === 'percent' || token.type === 'sqrt') {
      throw new CalcError('MALFORMED', token.start);
    }

    // eof
    throw new CalcError('MALFORMED', token.start);
  }
}

export function parse(tokens: Token[]): Node {
  return new Parser(tokens).parse();
}

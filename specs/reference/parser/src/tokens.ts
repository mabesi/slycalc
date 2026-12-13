export type TokenType =
  | 'number'
  | 'operator'
  | 'lparen'
  | 'rparen'
  | 'percent'
  | 'sqrt'
  | 'eof';

export interface Token {
  type: TokenType;
  /** Valor normalizado: número canônico ou operador ASCII. */
  value: string;
  /** Posição do primeiro caractere no texto original. */
  start: number;
  /** Posição após o último caractere. */
  end: number;
}

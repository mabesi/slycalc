export type BinaryOperator = '+' | '-' | '*' | '/' | '^';

export type Node =
  | { kind: 'number'; value: string }
  | { kind: 'binary'; op: BinaryOperator; left: Node; right: Node }
  | { kind: 'unary'; op: '-' | '+' | 'sqrt'; operand: Node }
  | { kind: 'percent'; operand: Node };

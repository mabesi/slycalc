export type CalcErrorCode =
  | 'DIV_ZERO'
  | 'MALFORMED'
  | 'UNBALANCED_PAREN'
  | 'OVERFLOW'
  | 'DOMAIN';

export const ERROR_MESSAGES: Record<CalcErrorCode, string> = {
  DIV_ZERO: 'Não é possível dividir por zero.',
  MALFORMED: 'Expressão incompleta ou inválida.',
  UNBALANCED_PAREN: 'Parênteses não fechados.',
  OVERFLOW: 'O resultado é grande demais para ser exibido.',
  DOMAIN: 'Esta operação não existe para esses valores.',
};

export class CalcError extends Error {
  code: CalcErrorCode;
  position: number;

  constructor(code: CalcErrorCode, position = -1, message?: string) {
    super(message ?? ERROR_MESSAGES[code]);
    this.name = 'CalcError';
    this.code = code;
    this.position = position;
  }
}

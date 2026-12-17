import { useWindowDimensions } from 'react-native';

export const BASE_WIDTH = 390;
export const BASE_HEIGHT = 844;

export function useScale() {
  const { width, height } = useWindowDimensions();
  return { width, height, s: width / BASE_WIDTH };
}

export interface NodePosition {
  x: number;
  y: number;
  labelTop: number;
}

/**
 * Posições dos 8 slots da Home, na ordem dos slots padrão (HOME-002).
 * A ordem foi escolhida para o layout de fábrica coincidir com o desenho original.
 */
export const NODE_POSITIONS: NodePosition[] = [
  { x: 329, y: 124, labelTop: 73 }, // Descontos
  { x: 331, y: 288, labelTop: 323 }, // Comparador
  { x: 313, y: 588, labelTop: 623 }, // Rachar Conta
  { x: 57, y: 288, labelTop: 323 }, // Parcelas
  { x: 44, y: 439, labelTop: 481 }, // Conversores
  { x: 346, y: 440, labelTop: 473 }, // Combustível
  { x: 80, y: 585, labelTop: 625 }, // Regra de 3
  { x: 59, y: 124, labelTop: 72 }, // Orçamento
];

export const KEY_ROWS: string[][] = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['0', 'sep', '=', '+'],
];

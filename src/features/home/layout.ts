import { useWindowDimensions } from 'react-native';

import type { IconName } from './icons';

export const BASE_WIDTH = 390;
export const BASE_HEIGHT = 844;

export function useScale() {
  const { width, height } = useWindowDimensions();
  return { width, height, s: width / BASE_WIDTH };
}

export interface NodeSpec {
  id: string;
  labelKey: string;
  icon: IconName;
  x: number;
  y: number;
  labelTop: number;
  route: string;
}

/** Centros medidos por máscara de alfa na imagem do emblema. */
export const NODES: NodeSpec[] = [
  { id: 'orcamento', labelKey: 'tool.orcamento', icon: 'orcamento', x: 59, y: 124, labelTop: 72, route: '/tool/orcamento' },
  { id: 'descontos', labelKey: 'tool.descontos', icon: 'descontos', x: 329, y: 124, labelTop: 73, route: '/tool/descontos' },
  { id: 'parcelas', labelKey: 'tool.parcelas', icon: 'parcelas', x: 57, y: 288, labelTop: 323, route: '/tool/parcelas' },
  { id: 'comparador', labelKey: 'tool.comparador', icon: 'comparador', x: 331, y: 288, labelTop: 323, route: '/tool/comparador' },
  { id: 'conversores', labelKey: 'tool.conversores', icon: 'conversores', x: 44, y: 439, labelTop: 481, route: '/tool/conversores' },
  { id: 'combustivel', labelKey: 'tool.combustivel', icon: 'combustivel', x: 346, y: 440, labelTop: 473, route: '/tool/combustivel' },
  { id: 'regra3', labelKey: 'tool.regra3', icon: 'regra3', x: 80, y: 585, labelTop: 625, route: '/tool/regra3' },
  { id: 'divisao', labelKey: 'tool.divisao', icon: 'cupom', x: 313, y: 588, labelTop: 623, route: '/tool/divisao' },
];

export const KEY_ROWS: string[][] = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['0', 'sep', '=', '+'],
];

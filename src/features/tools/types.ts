import type { CategoryId } from './conversor';

export type DescontosMode = 'parte' | 'desconto' | 'acrescimo' | 'variacao' | 'sucessivos';

export type UnitValue = 'g' | 'kg' | 'ml' | 'L' | 'un' | 'doses' | 'm' | 'm2';

export interface ProductDraft {
  price: string;
  quantity: string;
  unit: UnitValue;
}

export interface DescontosDraft {
  mode: DescontosMode;
  base: string;
  percent: string;
  percentB: string;
  from: string;
  to: string;
}

export type ParcelasMode = 'simple' | 'price';

export interface DivisaoDraft {
  total: string;
  people: string;
  tip: string;
  entries: string;
  cover: string;
  other: string;
  parts: string[];
  place: string;
  datetime: string;
}

export interface ParcelasDraft {
  mode: ParcelasMode;
  amount: string;
  installments: string;
  rate: string;
}

export interface ConversorDraft {
  category: CategoryId;
  from: string;
  to: string;
  value: string;
  rate: string;
}

export type Regra3Mode = 'direct' | 'inverse';

export interface Regra3Draft {
  mode: Regra3Mode;
  a: string;
  b: string;
  c: string;
}

export type GasFuel = 'gas' | 'ethanol' | 'diesel' | 'flex';

export interface GasDraft {
  fuel: GasFuel;
  gasShare: string;
  distance: string;
  consumption: string;
  price: string;
  ethanol: string;
  toll: string;
  people: string;
  roundTrip: boolean;
}

export interface OrcamentoExpense {
  description: string;
  amount: string;
  category: string;
}

export interface OrcamentoIncome {
  description: string;
  amount: string;
}

export interface OrcamentoDraft {
  incomes: OrcamentoIncome[];
  cap: string;
  expenses: OrcamentoExpense[];
}

export type MargemMode = 'costPrice' | 'costMargin' | 'priceMargin';

export interface MargemDraft {
  mode: MargemMode;
  cost: string;
  price: string;
  margin: string;
}

export type DatasMode = 'difference' | 'add' | 'age';
export type DateUnit = 'days' | 'weeks' | 'months';
export type DateSign = 'add' | 'subtract';

export interface DatasDraft {
  mode: DatasMode;
  start: string;
  end: string;
  date: string;
  amount: string;
  unit: DateUnit;
  sign: DateSign;
  birth: string;
  reference: string;
}

export type AreasMode = 'rectangle' | 'circle' | 'triangle';

export interface AreasOpening {
  width: string;
  height: string;
}

export interface AreasDraft {
  mode: AreasMode;
  width: string;
  height: string;
  diameter: string;
  base: string;
  allowance: string;
  openings: AreasOpening[];
}

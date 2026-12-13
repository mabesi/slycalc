import { create } from 'zustand';

import { getCategory } from './conversor';
import type {
  ConversorDraft,
  DescontosDraft,
  DescontosMode,
  DivisaoDraft,
  ParcelasDraft,
  ParcelasMode,
  ProductDraft,
  GasDraft,
  AreasDraft,
  AreasMode,
  AreasOpening,
  DatasDraft,
  DatasMode,
  DateSign,
  DateUnit,
  GasFuel,
  MargemDraft,
  MargemMode,
  OrcamentoDraft,
  OrcamentoExpense,
  OrcamentoIncome,
  Regra3Draft,
  Regra3Mode,
} from './types';

const DESCONTOS_INITIAL: DescontosDraft = {
  mode: 'desconto',
  base: '',
  percent: '',
  percentB: '',
  from: '',
  to: '',
};

const COMPARADOR_INITIAL: ProductDraft[] = [
  { price: '', quantity: '', unit: 'kg' },
  { price: '', quantity: '', unit: 'g' },
];

const DIVISAO_INITIAL: DivisaoDraft = {
  total: '',
  people: '',
  tip: '0',
  entries: '',
  cover: '',
  other: '',
  parts: [],
  place: '',
  datetime: '',
};

const PARCELAS_INITIAL: ParcelasDraft = {
  mode: 'simple',
  amount: '',
  installments: '',
  rate: '',
};

const CONVERSOR_INITIAL: ConversorDraft = {
  category: 'length',
  from: 'm',
  to: 'cm',
  value: '',
  rate: '',
};

const REGRA3_INITIAL: Regra3Draft = { mode: 'direct', a: '', b: '', c: '' };

const MARGEM_INITIAL: MargemDraft = { mode: 'costPrice', cost: '', price: '', margin: '' };

const AREAS_INITIAL: AreasDraft = {
  mode: 'rectangle',
  width: '',
  height: '',
  diameter: '',
  base: '',
  allowance: '10',
  openings: [],
};

const DATAS_INITIAL: DatasDraft = {
  mode: 'difference',
  start: '',
  end: '',
  date: '',
  amount: '1',
  unit: 'days',
  sign: 'add',
  birth: '',
  reference: '',
};

const ORCAMENTO_INITIAL: OrcamentoDraft = {
  incomes: [{ description: '', amount: '' }],
  cap: '',
  expenses: [],
};

const GAS_INITIAL: GasDraft = {
  fuel: 'gas',
  gasShare: '100',
  distance: '',
  consumption: '',
  price: '',
  ethanol: '',
  toll: '',
  people: '1',
  roundTrip: false,
};

interface DraftState {
  descontos: DescontosDraft;
  comparador: ProductDraft[];
  divisao: DivisaoDraft;
  parcelas: ParcelasDraft;
  conversor: ConversorDraft;
  regra3: Regra3Draft;
  gas: GasDraft;
  orcamento: OrcamentoDraft;
  margem: MargemDraft;
  datas: DatasDraft;
  areas: AreasDraft;
  setDescontosMode: (mode: DescontosMode) => void;
  setDescontosField: (field: Exclude<keyof DescontosDraft, 'mode'>, value: string) => void;
  clearDescontos: () => void;
  setComparador: (products: ProductDraft[]) => void;
  setDivisaoField: (field: Exclude<keyof DivisaoDraft, 'parts'>, value: string) => void;
  addDivisaoPart: () => void;
  removeDivisaoPart: (index: number) => void;
  setDivisaoPart: (index: number, value: string) => void;
  clearDivisao: () => void;
  setParcelasMode: (mode: ParcelasMode) => void;
  setParcelasField: (field: Exclude<keyof ParcelasDraft, 'mode'>, value: string) => void;
  clearParcelas: () => void;
  setConversorCategory: (category: ConversorDraft['category']) => void;
  setConversorField: (field: 'from' | 'to' | 'value' | 'rate', value: string) => void;
  swapConversor: () => void;
  clearConversor: () => void;
  setRegra3Mode: (mode: Regra3Mode) => void;
  setRegra3Field: (field: 'a' | 'b' | 'c', value: string) => void;
  clearRegra3: () => void;
  setGasField: (field: Exclude<keyof GasDraft, 'roundTrip' | 'fuel'>, value: string) => void;
  setGasFuel: (fuel: GasFuel) => void;
  setGasRoundTrip: (value: boolean) => void;
  clearGas: () => void;
  setOrcamentoCap: (value: string) => void;
  addOrcamentoIncome: () => void;
  removeOrcamentoIncome: (index: number) => void;
  setOrcamentoIncome: (index: number, field: keyof OrcamentoIncome, value: string) => void;
  addOrcamentoExpense: () => void;
  removeOrcamentoExpense: (index: number) => void;
  setOrcamentoExpense: (index: number, field: keyof OrcamentoExpense, value: string) => void;
  clearOrcamento: () => void;
  setMargemMode: (mode: MargemMode) => void;
  setMargemField: (field: 'cost' | 'price' | 'margin', value: string) => void;
  clearMargem: () => void;
  setDatasMode: (mode: DatasMode) => void;
  setDatasField: (field: Exclude<keyof DatasDraft, 'mode' | 'unit' | 'sign'>, value: string) => void;
  setDatasUnit: (unit: DateUnit) => void;
  setDatasSign: (sign: DateSign) => void;
  clearDatas: () => void;
  setAreasMode: (mode: AreasMode) => void;
  setAreasField: (field: 'width' | 'height' | 'diameter' | 'base' | 'allowance', value: string) => void;
  addAreasOpening: () => void;
  removeAreasOpening: (index: number) => void;
  setAreasOpening: (index: number, field: keyof AreasOpening, value: string) => void;
  clearAreas: () => void;
}

/**
 * Rascunhos em memória das ferramentas.
 * Sobrevivem à navegação durante a sessão e são descartados ao fechar o app.
 */
export const useToolDraft = create<DraftState>((set) => ({
  descontos: DESCONTOS_INITIAL,
  comparador: COMPARADOR_INITIAL,
  divisao: DIVISAO_INITIAL,
  parcelas: PARCELAS_INITIAL,
  conversor: CONVERSOR_INITIAL,
  regra3: REGRA3_INITIAL,
  gas: GAS_INITIAL,
  orcamento: ORCAMENTO_INITIAL,
  margem: MARGEM_INITIAL,
  datas: DATAS_INITIAL,
  areas: AREAS_INITIAL,

  setDescontosMode: (mode) => set((state) => ({ descontos: { ...state.descontos, mode } })),
  setDescontosField: (field, value) =>
    set((state) => ({ descontos: { ...state.descontos, [field]: value } })),
  clearDescontos: () =>
    set((state) => ({
      descontos: { ...state.descontos, base: '', percent: '', percentB: '', from: '', to: '' },
    })),
  setComparador: (products) => set({ comparador: products }),
  setDivisaoField: (field, value) =>
    set((state) => ({ divisao: { ...state.divisao, [field]: value } })),
  addDivisaoPart: () =>
    set((state) => ({ divisao: { ...state.divisao, parts: [...state.divisao.parts, ''] } })),
  removeDivisaoPart: (index) =>
    set((state) => ({
      divisao: { ...state.divisao, parts: state.divisao.parts.filter((_, i) => i !== index) },
    })),
  setDivisaoPart: (index, value) =>
    set((state) => ({
      divisao: {
        ...state.divisao,
        parts: state.divisao.parts.map((part, i) => (i === index ? value : part)),
      },
    })),
  clearDivisao: () => set({ divisao: { ...DIVISAO_INITIAL, parts: [] } }),
  setParcelasMode: (mode) => set((state) => ({ parcelas: { ...state.parcelas, mode } })),
  setParcelasField: (field, value) =>
    set((state) => ({ parcelas: { ...state.parcelas, [field]: value } })),
  clearParcelas: () =>
    set((state) => ({
      parcelas: { mode: state.parcelas.mode, amount: '', installments: '', rate: '' },
    })),
  setConversorCategory: (category) =>
    set((state) => {
      const definition = getCategory(category);
      const first = definition.units[0]?.id ?? '';
      const second = definition.units[1]?.id ?? first;
      return {
        conversor: { ...state.conversor, category, from: first, to: second, rate: '' },
      };
    }),
  setConversorField: (field, value) =>
    set((state) => ({ conversor: { ...state.conversor, [field]: value } })),
  swapConversor: () =>
    set((state) => ({
      conversor: { ...state.conversor, from: state.conversor.to, to: state.conversor.from },
    })),
  clearConversor: () =>
    set((state) => ({ conversor: { ...state.conversor, value: '', rate: '' } })),
  setRegra3Mode: (mode) => set((state) => ({ regra3: { ...state.regra3, mode } })),
  setRegra3Field: (field, value) =>
    set((state) => ({ regra3: { ...state.regra3, [field]: value } })),
  clearRegra3: () => set((state) => ({ regra3: { ...state.regra3, a: '', b: '', c: '' } })),
  setGasField: (field, value) => set((state) => ({ gas: { ...state.gas, [field]: value } })),
  setGasFuel: (fuel) => set((state) => ({ gas: { ...state.gas, fuel } })),
  setGasRoundTrip: (value) => set((state) => ({ gas: { ...state.gas, roundTrip: value } })),
  clearGas: () => set({ gas: { ...GAS_INITIAL } }),
  setOrcamentoCap: (value) =>
    set((state) => ({ orcamento: { ...state.orcamento, cap: value } })),
  addOrcamentoIncome: () =>
    set((state) => ({
      orcamento: {
        ...state.orcamento,
        incomes: [...state.orcamento.incomes, { description: '', amount: '' }],
      },
    })),
  removeOrcamentoIncome: (index) =>
    set((state) => ({
      orcamento: {
        ...state.orcamento,
        incomes: state.orcamento.incomes.filter((_, i) => i !== index),
      },
    })),
  setOrcamentoIncome: (index, field, value) =>
    set((state) => ({
      orcamento: {
        ...state.orcamento,
        incomes: state.orcamento.incomes.map((income, i) =>
          i === index ? { ...income, [field]: value } : income,
        ),
      },
    })),
  addOrcamentoExpense: () =>
    set((state) => ({
      orcamento: {
        ...state.orcamento,
        expenses: [
          ...state.orcamento.expenses,
          { description: '', amount: '', category: 'food' },
        ],
      },
    })),
  removeOrcamentoExpense: (index) =>
    set((state) => ({
      orcamento: {
        ...state.orcamento,
        expenses: state.orcamento.expenses.filter((_, i) => i !== index),
      },
    })),
  setOrcamentoExpense: (index, field, value) =>
    set((state) => ({
      orcamento: {
        ...state.orcamento,
        expenses: state.orcamento.expenses.map((expense, i) =>
          i === index ? { ...expense, [field]: value } : expense,
        ),
      },
    })),
  clearOrcamento: () =>
    set({
      orcamento: { incomes: [{ description: '', amount: '' }], cap: '', expenses: [] },
    }),
  setMargemMode: (mode) => set((state) => ({ margem: { ...state.margem, mode } })),
  setMargemField: (field, value) =>
    set((state) => ({ margem: { ...state.margem, [field]: value } })),
  clearMargem: () => set((state) => ({ margem: { ...state.margem, cost: '', price: '', margin: '' } })),
  setDatasMode: (mode) => set((state) => ({ datas: { ...state.datas, mode } })),
  setDatasField: (field, value) =>
    set((state) => ({ datas: { ...state.datas, [field]: value } })),
  setDatasUnit: (unit) => set((state) => ({ datas: { ...state.datas, unit } })),
  setDatasSign: (sign) => set((state) => ({ datas: { ...state.datas, sign } })),
  clearDatas: () =>
    set((state) => ({
      datas: {
        ...state.datas,
        start: '',
        end: '',
        date: '',
        amount: '1',
        birth: '',
        reference: '',
      },
    })),
  setAreasMode: (mode) => set((state) => ({ areas: { ...state.areas, mode } })),
  setAreasField: (field, value) =>
    set((state) => ({ areas: { ...state.areas, [field]: value } })),
  addAreasOpening: () =>
    set((state) => ({
      areas: { ...state.areas, openings: [...state.areas.openings, { width: '', height: '' }] },
    })),
  removeAreasOpening: (index) =>
    set((state) => ({
      areas: { ...state.areas, openings: state.areas.openings.filter((_, i) => i !== index) },
    })),
  setAreasOpening: (index, field, value) =>
    set((state) => ({
      areas: {
        ...state.areas,
        openings: state.areas.openings.map((opening, i) =>
          i === index ? { ...opening, [field]: value } : opening,
        ),
      },
    })),
  clearAreas: () => set({ areas: { ...AREAS_INITIAL, openings: [] } }),
}));

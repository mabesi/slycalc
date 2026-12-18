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

type DraftKey =
  | 'descontos'
  | 'comparador'
  | 'divisao'
  | 'parcelas'
  | 'conversor'
  | 'regra3'
  | 'gas'
  | 'orcamento'
  | 'margem'
  | 'datas'
  | 'areas';

const TOOL_DRAFT_KEYS: Record<string, DraftKey> = {
  descontos: 'descontos',
  comparador: 'comparador',
  divisao: 'divisao',
  parcelas: 'parcelas',
  conversores: 'conversor',
  combustivel: 'gas',
  regra3: 'regra3',
  orcamento: 'orcamento',
  margem: 'margem',
  datas: 'datas',
  areas: 'areas',
};

type RawDraft = Record<string, unknown>;

function isRecord(value: unknown): value is RawDraft {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function flag(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function option<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function sanitizeDraft(key: DraftKey, raw: RawDraft): unknown {
  switch (key) {
    case 'descontos':
      return {
        mode: option(raw.mode, ['parte', 'desconto', 'acrescimo', 'variacao', 'sucessivos'] as const, 'desconto'),
        base: text(raw.base),
        percent: text(raw.percent),
        percentB: text(raw.percentB),
        from: text(raw.from),
        to: text(raw.to),
      };
    case 'comparador': {
      const units = ['g', 'kg', 'ml', 'L', 'un', 'doses', 'm', 'm2'] as const;
      const list = Array.isArray(raw.products)
        ? raw.products
        : Array.isArray(raw)
          ? raw
          : null;
      const source = list ?? (Array.isArray(raw) ? raw : []);
      const items = source
        .filter(isRecord)
        .slice(0, 10)
        .map((item) => ({
          price: text(item.price),
          quantity: text(item.quantity),
          unit: option(item.unit, units, 'kg'),
        }));
      return items.length >= 2 ? items : COMPARADOR_INITIAL;
    }
    case 'divisao':
      return {
        total: text(raw.total),
        people: text(raw.people),
        tip: text(raw.tip, '0'),
        entries: text(raw.entries),
        cover: text(raw.cover),
        other: text(raw.other),
        parts: Array.isArray(raw.parts)
          ? raw.parts.filter((part): part is string => typeof part === 'string').slice(0, 50)
          : [],
        place: text(raw.place),
        datetime: text(raw.datetime),
      };
    case 'parcelas':
      return {
        mode: option(raw.mode, ['simple', 'price'] as const, 'simple'),
        amount: text(raw.amount),
        installments: text(raw.installments),
        rate: text(raw.rate),
      };
    case 'conversor': {
      const categories = [
        'length',
        'mass',
        'volume',
        'area',
        'temperature',
        'speed',
        'time',
        'cooking',
        'currency',
      ] as const;
      const category = option(raw.category, categories, 'length');
      const definition = getCategory(category);
      const from = definition.units.some((unit) => unit.id === raw.from)
        ? text(raw.from)
        : (definition.units[0]?.id ?? '');
      const to = definition.units.some((unit) => unit.id === raw.to)
        ? text(raw.to)
        : (definition.units[1]?.id ?? from);
      return { category, from, to, value: text(raw.value), rate: text(raw.rate) };
    }
    case 'regra3':
      return {
        mode: option(raw.mode, ['direct', 'inverse'] as const, 'direct'),
        a: text(raw.a),
        b: text(raw.b),
        c: text(raw.c),
      };
    case 'gas':
      return {
        fuel: option(raw.fuel, ['gas', 'ethanol', 'diesel', 'flex'] as const, 'gas'),
        gasShare: text(raw.gasShare, '100'),
        distance: text(raw.distance),
        consumption: text(raw.consumption),
        price: text(raw.price),
        ethanol: text(raw.ethanol),
        toll: text(raw.toll),
        people: text(raw.people, '1'),
        roundTrip: flag(raw.roundTrip),
      };
    case 'orcamento': {
      const incomes = (Array.isArray(raw.incomes) ? raw.incomes : [])
        .filter(isRecord)
        .slice(0, 50)
        .map((income) => ({ description: text(income.description), amount: text(income.amount) }));
      const expenses = (Array.isArray(raw.expenses) ? raw.expenses : [])
        .filter(isRecord)
        .slice(0, 100)
        .map((expense) => ({
          description: text(expense.description),
          amount: text(expense.amount),
          category: text(expense.category, 'food'),
        }));
      return {
        incomes: incomes.length > 0 ? incomes : [{ description: '', amount: '' }],
        cap: text(raw.cap),
        expenses,
      };
    }
    case 'margem':
      return {
        mode: option(raw.mode, ['costPrice', 'costMargin', 'priceMargin'] as const, 'costPrice'),
        cost: text(raw.cost),
        price: text(raw.price),
        margin: text(raw.margin),
      };
    case 'datas':
      return {
        mode: option(raw.mode, ['difference', 'add', 'age'] as const, 'difference'),
        start: text(raw.start),
        end: text(raw.end),
        date: text(raw.date),
        amount: text(raw.amount, '1'),
        unit: option(raw.unit, ['days', 'weeks', 'months'] as const, 'days'),
        sign: option(raw.sign, ['add', 'subtract'] as const, 'add'),
        birth: text(raw.birth),
        reference: text(raw.reference),
      };
    case 'areas': {
      const openings = (Array.isArray(raw.openings) ? raw.openings : [])
        .filter(isRecord)
        .slice(0, 50)
        .map((opening) => ({ width: text(opening.width), height: text(opening.height) }));
      return {
        mode: option(raw.mode, ['rectangle', 'circle', 'triangle'] as const, 'rectangle'),
        width: text(raw.width),
        height: text(raw.height),
        diameter: text(raw.diameter),
        base: text(raw.base),
        allowance: text(raw.allowance, '10'),
        openings,
      };
    }
  }
}

/** Salva o rascunho atual da ferramenta para reabri-lo depois pelo histórico. */
export function snapshotToolDraft(toolId: string): string | null {
  const key = TOOL_DRAFT_KEYS[toolId];
  if (!key) return null;
  try {
    const state = useToolDraft.getState();
    return JSON.stringify(state[key]);
  } catch {
    return null;
  }
}

/** Restaura um rascunho salvo no histórico, validando os campos antes de aplicar. */
export function restoreToolDraft(toolId: string, payload: string | null): boolean {
  const key = TOOL_DRAFT_KEYS[toolId];
  if (!key || !payload) return false;
  try {
    const parsed: unknown = JSON.parse(payload);
    if (!isRecord(parsed)) return false;
    let source = parsed;
    if (key === 'comparador' && Array.isArray(parsed)) {
      source = { products: parsed };
    }
    const sanitized = sanitizeDraft(key, source);
    useToolDraft.setState({ [key]: sanitized } as Partial<DraftState>);
    return true;
  } catch {
    return false;
  }
}

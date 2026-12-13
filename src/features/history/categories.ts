export type HistoryCategory = 'math' | 'finance' | 'shopping' | 'daily' | 'converters';

export const TOOL_CATEGORY: Record<string, HistoryCategory> = {
  descontos: 'math',
  regra3: 'math',
  parcelas: 'finance',
  orcamento: 'finance',
  margem: 'finance',
  comparador: 'shopping',
  divisao: 'daily',
  combustivel: 'daily',
  datas: 'daily',
  areas: 'daily',
  conversores: 'converters',
};

export function categoryForTool(toolId: string | null | undefined): HistoryCategory | null {
  if (!toolId) return null;
  return TOOL_CATEGORY[toolId] ?? null;
}

export interface HistoryTool {
  id: string;
  labelKey: string;
  category: HistoryCategory;
}

export const HISTORY_TOOLS: HistoryTool[] = [
  { id: 'descontos', labelKey: 'tool.descontos', category: 'math' },
  { id: 'regra3', labelKey: 'tool.regra3', category: 'math' },
  { id: 'parcelas', labelKey: 'tool.parcelas', category: 'finance' },
  { id: 'orcamento', labelKey: 'tool.orcamento', category: 'finance' },
  { id: 'margem', labelKey: 'tool.margem', category: 'finance' },
  { id: 'comparador', labelKey: 'tool.comparador', category: 'shopping' },
  { id: 'divisao', labelKey: 'tool.divisao', category: 'daily' },
  { id: 'combustivel', labelKey: 'tool.combustivel', category: 'daily' },
  { id: 'datas', labelKey: 'tool.datas', category: 'daily' },
  { id: 'areas', labelKey: 'tool.areas', category: 'daily' },
  { id: 'conversores', labelKey: 'tool.conversores', category: 'converters' },
];

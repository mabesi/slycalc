import type { IconName } from './icons';

export interface ToolDef {
  id: string;
  icon: IconName;
  labelKey: string;
  descriptionKey: string;
  route: string;
}

export const TOOL_DEFS: ToolDef[] = [
  { id: 'descontos', icon: 'descontos', labelKey: 'tool.descontos', descriptionKey: 'help.descontos', route: '/tool/descontos' },
  { id: 'comparador', icon: 'comparador', labelKey: 'tool.comparador', descriptionKey: 'help.comparador', route: '/tool/comparador' },
  { id: 'divisao', icon: 'cupom', labelKey: 'tool.divisao', descriptionKey: 'help.divisao', route: '/tool/divisao' },
  { id: 'parcelas', icon: 'parcelas', labelKey: 'tool.parcelas', descriptionKey: 'help.parcelas', route: '/tool/parcelas' },
  { id: 'conversores', icon: 'conversores', labelKey: 'tool.conversores', descriptionKey: 'help.conversores', route: '/tool/conversores' },
  { id: 'combustivel', icon: 'combustivel', labelKey: 'tool.combustivel', descriptionKey: 'help.combustivel', route: '/tool/combustivel' },
  { id: 'regra3', icon: 'regra3', labelKey: 'tool.regra3', descriptionKey: 'help.regra3', route: '/tool/regra3' },
  { id: 'orcamento', icon: 'orcamento', labelKey: 'tool.orcamento', descriptionKey: 'help.orcamento', route: '/tool/orcamento' },
  { id: 'margem', icon: 'margem', labelKey: 'tool.margem', descriptionKey: 'help.margem', route: '/tool/margem' },
  { id: 'datas', icon: 'datas', labelKey: 'tool.datas', descriptionKey: 'help.datas', route: '/tool/datas' },
  { id: 'areas', icon: 'areas', labelKey: 'tool.areas', descriptionKey: 'help.areas', route: '/tool/areas' },
];

export function toolDef(id: string | null | undefined): ToolDef | undefined {
  if (!id) return undefined;
  return TOOL_DEFS.find((tool) => tool.id === id);
}

/** Slots 3 — padrão de fábrica (HOME-002). */
export const DEFAULT_SLOTS = [
  'descontos',
  'comparador',
  'divisao',
  'parcelas',
  'conversores',
  'combustivel',
  'regra3',
  'orcamento',
];

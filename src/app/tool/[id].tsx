import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { useTheme } from '@/theme/themeStore';
import { PlaceholderScreen } from '@/features/common/PlaceholderScreen';
import { useHomePrefs } from '@/features/home/homePrefs';
import { ComparadorScreen } from '@/features/tools/ComparadorScreen';
import { ConversorScreen } from '@/features/tools/ConversorScreen';
import { AreasScreen } from '@/features/tools/AreasScreen';
import { DatasScreen } from '@/features/tools/DatasScreen';
import { DescontosScreen } from '@/features/tools/DescontosScreen';
import { GasScreen } from '@/features/tools/GasScreen';
import { MargemScreen } from '@/features/tools/MargemScreen';
import { OrcamentoScreen } from '@/features/tools/OrcamentoScreen';
import { DivisaoScreen } from '@/features/tools/DivisaoScreen';
import { ParcelasScreen } from '@/features/tools/ParcelasScreen';
import { Regra3Screen } from '@/features/tools/Regra3Screen';
import { useTranslation } from '@/i18n/useTranslation';

const TOOL_KEYS: Record<string, string> = {
  descontos: 'tool.descontos',
  comparador: 'tool.comparador',
  divisao: 'tool.divisao',
  parcelas: 'tool.parcelas',
  conversores: 'tool.conversores',
  combustivel: 'tool.combustivel',
  regra3: 'tool.regra3',
  orcamento: 'tool.orcamento',
};

export default function ToolRoute() {
  useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const recordUsage = useHomePrefs((state) => state.recordUsage);

  useEffect(() => {
    if (id) recordUsage(id);
  }, [id, recordUsage]);

  if (id === 'descontos') return <DescontosScreen />;
  if (id === 'comparador') return <ComparadorScreen />;
  if (id === 'divisao') return <DivisaoScreen />;
  if (id === 'parcelas') return <ParcelasScreen />;
  if (id === 'conversores') return <ConversorScreen />;
  if (id === 'combustivel') return <GasScreen />;
  if (id === 'orcamento') return <OrcamentoScreen />;
  if (id === 'margem') return <MargemScreen />;
  if (id === 'datas') return <DatasScreen />;
  if (id === 'areas') return <AreasScreen />;
  if (id === 'regra3') return <Regra3Screen />;

  const key = TOOL_KEYS[id ?? ''] ?? 'home.title';
  return <PlaceholderScreen title={t(key)} description={t('calculator.description')} />;
}

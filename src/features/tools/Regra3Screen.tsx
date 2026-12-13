import type Decimal from 'decimal.js';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Defs, Line, Marker, Path } from 'react-native-svg';

import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';

import {
  ActionBar,
  Chips,
  EmptyHint,
  FormulaBlock,
  ToolHeader,
  ToolScreen,
  ToolScroll,
} from './components';
import { useToolDraft } from './draftStore';
import { formatNumber } from './format';
import { parseAmount } from './parse';
import { toolType } from './typography';
import type { Regra3Mode } from './types';

const ARROW_HEIGHT = 56;

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      main: string;
      value: string;
      label: string;
      formula: string;
    };

interface RuleCellProps {
  label: string;
  value: string;
  onChangeText?: (text: string) => void;
  result?: string;
}

function RuleCell({ label, value, onChangeText, result }: RuleCellProps) {
  const readOnly = result !== undefined;

  return (
    <View style={[styles.cell, readOnly && styles.cellResult]}>
      <Text style={[styles.cellLabel, readOnly && styles.cellLabelResult]}>{label}</Text>
      {readOnly ? (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.45}
          style={styles.cellResultValue}
        >
          {result}
        </Text>
      ) : (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          accessibilityLabel={label}
          keyboardType="decimal-pad"
          placeholder="0"
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.accent}
          style={styles.cellInput}
        />
      )}
    </View>
  );
}

export function Regra3Screen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { mode, a, b, c } = useToolDraft((state) => state.regra3);
  const setMode = useToolDraft((state) => state.setRegra3Mode);
  const setField = useToolDraft((state) => state.setRegra3Field);
  const clear = useToolDraft((state) => state.clearRegra3);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);
  const [arrowWidth, setArrowWidth] = useState(0);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const aValue = parseAmount(a, decimalSeparator);
    const bValue = parseAmount(b, decimalSeparator);
    const cValue = parseAmount(c, decimalSeparator);

    if (!aValue || !bValue || !cValue || aValue.isZero() || cValue.isZero()) {
      return { kind: 'hint', message: t('regra3.invalid') };
    }

    const result =
      mode === 'direct'
        ? bValue.times(cValue).div(aValue)
        : aValue.times(bValue).div(cValue);

    const format = (value: Decimal) => formatNumber(value, locale);
    return {
      kind: 'result',
      main: format(result),
      value: format(result),
      label: `${format(aValue)} → ${format(bValue)} · ${format(cValue)} → X`,
      formula: mode === 'direct' ? t('formula.regra3Direct') : t('formula.regra3Inverse'),
    };
  }, [mode, a, b, c, locale, decimalSeparator, t]);

  const ready = evaluation.kind === 'result';
  const shareText = ready ? `${evaluation.label} = ${evaluation.main}` : '';

  const onCopy = async () => {
    if (!ready) return;
    await Clipboard.setStringAsync(shareText);
    setFeedback('copied');
  };

  const onShare = async () => {
    if (!ready) return;
    await Share.share({ message: shareText });
  };

  const onSave = async () => {
    if (!ready) return;
    await addToHistory({ toolId: 'regra3', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  const left = arrowWidth * 0.25;
  const right = arrowWidth * 0.75;

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.regra3')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Chips
          neon
          options={[
            { value: 'direct', label: t('regra3.direct') },
            { value: 'inverse', label: t('regra3.inverse') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as Regra3Mode)}
        />

        <Text style={styles.hint}>{t('regra3.hint')}</Text>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <RuleCell label={t('field.a')} value={a} onChangeText={(text) => setField('a', text)} />
            <RuleCell label={t('field.b')} value={b} onChangeText={(text) => setField('b', text)} />
          </View>

          <View
            style={styles.arrowArea}
            onLayout={(event) => setArrowWidth(event.nativeEvent.layout.width)}
          >
            {arrowWidth > 0 ? (
              <Svg width={arrowWidth} height={ARROW_HEIGHT}>
                <Defs>
                  <Marker
                    id="arrowStart"
                    viewBox="0 0 10 10"
                    refX="1"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <Path d="M10,0 L0,5 L10,10 Z" fill={colors.cyan} />
                  </Marker>
                  <Marker
                    id="arrowEnd"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <Path d="M0,0 L10,5 L0,10 Z" fill={colors.cyan} />
                  </Marker>
                </Defs>
                <Line
                  x1={left}
                  y1={4}
                  x2={right}
                  y2={ARROW_HEIGHT - 4}
                  stroke={colors.cyanDeep}
                  strokeOpacity={0.25}
                  strokeWidth={6}
                />
                <Line
                  x1={right}
                  y1={4}
                  x2={left}
                  y2={ARROW_HEIGHT - 4}
                  stroke={colors.cyanDeep}
                  strokeOpacity={0.25}
                  strokeWidth={6}
                />
                <Line
                  x1={left}
                  y1={4}
                  x2={right}
                  y2={ARROW_HEIGHT - 4}
                  stroke={colors.cyan}
                  strokeWidth={2}
                  markerStart="url(#arrowStart)"
                  markerEnd="url(#arrowEnd)"
                />
                <Line
                  x1={right}
                  y1={4}
                  x2={left}
                  y2={ARROW_HEIGHT - 4}
                  stroke={colors.cyan}
                  strokeWidth={2}
                  markerStart="url(#arrowStart)"
                  markerEnd="url(#arrowEnd)"
                />
              </Svg>
            ) : null}
          </View>

          <View style={styles.gridRow}>
            <RuleCell label={t('field.c')} value={c} onChangeText={(text) => setField('c', text)} />
            <RuleCell label="X" value="" result={ready ? evaluation.main : '—'} />
          </View>
        </View>

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <FormulaBlock neon>{evaluation.formula}</FormulaBlock>
            <ActionBar neon onCopy={onCopy} onShare={onShare} onSave={onSave} />
            {feedback ? (
              <Text style={styles.feedback}>
                {feedback === 'saved' ? t('result.saved') : t('common.copied')}
              </Text>
            ) : null}
          </>
        ) : null}
      </ToolScroll>
    </ToolScreen>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  hint: {
    ...toolType.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.violet,
    marginTop: spacing.sm,
  },
  grid: { marginTop: spacing.md },
  gridRow: { flexDirection: 'row', gap: 12 },
  cell: {
    flex: 1,
    minHeight: 86,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
    backgroundColor: withAlpha(colors.violetShadow, 0.14),
    borderRadius: radius.sm,
  },
  cellResult: {
    borderColor: withAlpha(colors.cyanDeep, 0.75),
    backgroundColor: withAlpha(colors.cyanShadow, 0.14),
  },
  cellLabel: { ...toolType.label, color: colors.violet },
  cellLabelResult: {
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.85),
    textShadowRadius: 8,
  },
  cellInput: {
    ...toolType.input,
    fontSize: 24,
    color: colors.gold,
    textAlign: 'center',
    paddingVertical: 0,
    marginTop: 4,
  },
  cellResultValue: {
    ...toolType.input,
    fontSize: 28,
    color: colors.gold,
    textAlign: 'center',
    textShadowColor: glow(colors.goldDeep, 0.85),
    textShadowRadius: 12,
    marginTop: 4,
  },
  arrowArea: { height: ARROW_HEIGHT },
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
}));

import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, spacing } from '@/theme/tokens';
import { toolType } from './typography';

import {
  ActionBar,
  Chips,
  EmptyHint,
  Field,
  FormulaBlock,
  ResultBlock,
  ToolHeader,
  ToolScreen,
  ToolScroll,
} from './components';
import { useToolDraft } from './draftStore';
import { formatMoney, formatPercent } from './format';
import { parseAmount, parsePositive } from './parse';
import type { DescontosMode } from './types';

interface Evaluation {
  caption: string;
  main: string;
  value: string;
  label: string;
  rows: { label: string; value: string }[];
  formula: string;
}

const QUICK_PERCENTS = ['5', '10', '15', '20', '30'];

export function DescontosScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { mode, base, percent, percentB, from, to } = useToolDraft((state) => state.descontos);
  const setMode = useToolDraft((state) => state.setDescontosMode);
  const setField = useToolDraft((state) => state.setDescontosField);
  const clearFields = useToolDraft((state) => state.clearDescontos);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation | 'empty' | 'limit'>(() => {
    if (mode === 'variacao') {
      const a = parsePositive(from, decimalSeparator);
      const b = parseAmount(to, decimalSeparator);
      if (!a || !b || b.isNegative()) return 'empty';

      const difference = b.minus(a);
      const variation = difference.div(a).times(100);
      const label = `${formatMoney(a, locale)} → ${formatMoney(b, locale)}`;
      return {
        caption: t('result.variation'),
        main: formatPercent(variation, locale, true),
        value: formatPercent(variation, locale, true),
        label,
        rows: [
          { label: t('field.from'), value: formatMoney(a, locale) },
          { label: t('field.to'), value: formatMoney(b, locale) },
          { label: t('result.difference'), value: formatMoney(difference.abs(), locale) },
        ],
        formula: t('formula.variacao'),
      };
    }

    const amount = parsePositive(base, decimalSeparator);
    const rate = parseAmount(percent, decimalSeparator);
    if (!amount || !rate || rate.isNegative()) return 'empty';
    if ((mode === 'desconto' || mode === 'sucessivos') && rate.gt(100)) return 'limit';

    const fraction = rate.div(100);

    if (mode === 'sucessivos') {
      const second = parseAmount(percentB, decimalSeparator);
      if (!second || second.isNegative()) return 'empty';
      if (second.gt(100)) return 'limit';

      const factor = new Numeric(1).minus(fraction).times(new Numeric(1).minus(second.div(100)));
      const final = amount.times(factor);
      const totalDiscount = new Numeric(1).minus(factor).times(100);
      const savings = amount.times(totalDiscount).div(100);
      return {
        caption: t('result.final'),
        main: formatMoney(final, locale),
        value: formatMoney(final, locale),
        label: `${formatMoney(amount, locale)} − ${formatPercent(rate, locale)} − ${formatPercent(second, locale)}`,
        rows: [
          { label: t('result.totalDiscount'), value: formatPercent(totalDiscount, locale) },
          { label: t('result.savings'), value: formatMoney(savings, locale) },
        ],
        formula: t('formula.sucessivos'),
      };
    }

    if (mode === 'parte') {
      const part = amount.times(fraction);
      return {
        caption: t('result.part'),
        main: formatMoney(part, locale),
        value: formatMoney(part, locale),
        label: `${formatPercent(rate, locale)} × ${formatMoney(amount, locale)}`,
        rows: [
          { label: t('field.base'), value: formatMoney(amount, locale) },
          { label: t('field.percent'), value: formatPercent(rate, locale) },
        ],
        formula: t('formula.parte'),
      };
    }

    if (mode === 'desconto') {
      const final = amount.times(new Numeric(1).minus(fraction));
      const savings = amount.times(fraction);
      return {
        caption: t('result.final'),
        main: formatMoney(final, locale),
        value: formatMoney(final, locale),
        label: `${formatMoney(amount, locale)} − ${formatPercent(rate, locale)}`,
        rows: [{ label: t('result.savings'), value: formatMoney(savings, locale) }],
        formula: t('formula.desconto'),
      };
    }

    const final = amount.times(new Numeric(1).plus(fraction));
    const increase = amount.times(fraction);
    return {
      caption: t('result.final'),
      main: formatMoney(final, locale),
      value: formatMoney(final, locale),
      label: `${formatMoney(amount, locale)} + ${formatPercent(rate, locale)}`,
      rows: [{ label: t('result.increase'), value: formatMoney(increase, locale) }],
      formula: t('formula.acrescimo'),
    };
  }, [mode, base, percent, percentB, from, to, decimalSeparator, locale, t]);

  const ready = evaluation !== 'empty' && evaluation !== 'limit';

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
    await addToHistory({ toolId: 'descontos', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader title={t('tool.descontos')} action={{ label: t('common.clear'), onPress: clearFields }} />
      <ToolScroll>
        <Chips
          neon
          wrap
          options={[
            { value: 'desconto', label: t('mode.desconto') },
            { value: 'sucessivos', label: t('mode.sucessivos') },
            { value: 'acrescimo', label: t('mode.acrescimo') },
            { value: 'variacao', label: t('mode.variacao') },
            { value: 'parte', label: t('mode.parte') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as DescontosMode)}
        />

        {mode === 'variacao' ? (
          <>
            <Field label={t('field.from')} value={from} onChangeText={(text) => setField('from', text)} />
            <Field label={t('field.to')} value={to} onChangeText={(text) => setField('to', text)} />
          </>
        ) : mode === 'sucessivos' ? (
          <>
            <Field label={t('field.value')} value={base} onChangeText={(text) => setField('base', text)} />
            <Field
              label={t('field.percentA')}
              value={percent}
              onChangeText={(text) => setField('percent', text)}
              unit="%"
            />
            <Field
              label={t('field.percentB')}
              value={percentB}
              onChangeText={(text) => setField('percentB', text)}
              unit="%"
            />

            <View style={styles.quick}>
              <Chips
                neon
                options={QUICK_PERCENTS.map((value) => ({ value, label: `${value}%` }))}
                selected={percent}
                onSelect={(value) => setField('percent', value)}
              />
            </View>
          </>
        ) : (
          <>
            <Field
              label={mode === 'parte' ? t('field.base') : t('field.value')}
              value={base}
              onChangeText={(text) => setField('base', text)}
            />
            <Field label={t('field.percent')} value={percent} onChangeText={(text) => setField('percent', text)} unit="%" />

            <View style={styles.quick}>
              <Chips
                neon
                options={QUICK_PERCENTS.map((value) => ({ value, label: `${value}%` }))}
                selected={percent}
                onSelect={(value) => setField('percent', value)}
              />
            </View>
          </>
        )}

        {evaluation === 'empty' ? <EmptyHint neon>{t('result.invalid')}</EmptyHint> : null}
        {evaluation === 'limit' ? <EmptyHint neon>{t('result.percentLimit')}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={evaluation.caption}
              main={evaluation.main}
              rows={evaluation.rows}
            />
            <FormulaBlock neon>{evaluation.formula}</FormulaBlock>
            <ActionBar
              neon
              onCopy={onCopy}
              onShare={onShare}
              onSave={onSave}
              disabled={false}
            />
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
  quick: { marginTop: spacing.md },
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
}));

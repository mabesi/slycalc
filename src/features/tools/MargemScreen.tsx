import type Decimal from 'decimal.js';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text } from 'react-native';

import { Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, spacing } from '@/theme/tokens';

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
import { currencySymbol, formatMoney, formatPercent } from './format';
import { parseAmount, parsePositive } from './parse';
import { toolType } from './typography';
import type { MargemMode } from './types';

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      caption: string;
      main: string;
      value: string;
      label: string;
      rows: { label: string; value: string }[];
      note?: string;
      formula: string;
    };

export function MargemScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { mode, cost, price, margin } = useToolDraft((state) => state.margem);
  const setMode = useToolDraft((state) => state.setMargemMode);
  const setField = useToolDraft((state) => state.setMargemField);
  const clear = useToolDraft((state) => state.clearMargem);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const money = (value: Decimal) => formatMoney(value, locale);
    const percent = (value: Decimal) => formatPercent(value, locale);

    if (mode === 'costPrice') {
      const costValue = parseAmount(cost, decimalSeparator);
      const priceValue = parseAmount(price, decimalSeparator);
      if (
        !costValue ||
        !priceValue ||
        costValue.isNegative() ||
        priceValue.isNegative()
      ) {
        return { kind: 'hint', message: t('margem.invalid') };
      }

      const profit = priceValue.minus(costValue);
      const marginValue = priceValue.gt(0) ? profit.div(priceValue).times(100) : null;
      const markup = costValue.gt(0) ? profit.div(costValue).times(100) : null;
      const notes: string[] = [];
      if (priceValue.isZero()) notes.push(t('margem.zeroPrice'));
      if (costValue.isZero()) notes.push(t('margem.zeroCost'));

      return {
        kind: 'result',
        caption: profit.isNegative() ? t('margem.loss') : t('margem.profit'),
        main: money(profit),
        value: money(profit),
        label: `${money(costValue)} → ${money(priceValue)}`,
        rows: [
          { label: t('margem.margin'), value: marginValue ? percent(marginValue) : '—' },
          { label: t('margem.markup'), value: markup ? percent(markup) : '—' },
        ],
        note: notes.length > 0 ? notes.join(' · ') : undefined,
        formula: t('formula.margem'),
      };
    }

    const rateValue = parseAmount(margin, decimalSeparator);
    if (!rateValue || rateValue.isNegative() || rateValue.gte(100)) {
      return { kind: 'hint', message: t('margem.invalidMargin') };
    }

    if (mode === 'costMargin') {
      const costValue = parsePositive(cost, decimalSeparator);
      if (!costValue) return { kind: 'hint', message: t('margem.invalid') };

      const priceValue = costValue.div(new Numeric(1).minus(rateValue.div(100)));
      const profit = priceValue.minus(costValue);
      const markup = profit.div(costValue).times(100);
      return {
        kind: 'result',
        caption: t('margem.resultPrice'),
        main: money(priceValue),
        value: money(priceValue),
        label: `${money(costValue)} · ${percent(rateValue)}`,
        rows: [
          { label: t('margem.profit'), value: money(profit) },
          { label: t('margem.margin'), value: percent(rateValue) },
          { label: t('margem.markup'), value: percent(markup) },
        ],
        formula: t('formula.margem'),
      };
    }

    const priceValue = parsePositive(price, decimalSeparator);
    if (!priceValue) return { kind: 'hint', message: t('margem.invalid') };

    const costValue = priceValue.times(new Numeric(1).minus(rateValue.div(100)));
    const profit = priceValue.minus(costValue);
    const markup = costValue.gt(0) ? profit.div(costValue).times(100) : null;
    return {
      kind: 'result',
      caption: t('margem.resultCost'),
      main: money(costValue),
      value: money(costValue),
      label: `${money(priceValue)} · ${percent(rateValue)}`,
      rows: [
        { label: t('margem.profit'), value: money(profit) },
        { label: t('margem.margin'), value: percent(rateValue) },
        { label: t('margem.markup'), value: markup ? percent(markup) : '—' },
      ],
      formula: t('formula.margem'),
    };
  }, [mode, cost, price, margin, locale, decimalSeparator, t]);

  const ready = evaluation.kind === 'result';
  const shareText = ready
    ? [
        `${evaluation.label} = ${evaluation.main}`,
        ...evaluation.rows.map((row) => `${row.label}: ${row.value}`),
      ].join('\n')
    : '';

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
    await addToHistory({ toolId: 'margem', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.margem')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Chips
          neon
          wrap
          options={[
            { value: 'costPrice', label: t('margem.modeCostPrice') },
            { value: 'costMargin', label: t('margem.modeCostMargin') },
            { value: 'priceMargin', label: t('margem.modePriceMargin') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as MargemMode)}
        />

        {mode === 'priceMargin' ? (
          <Field
            label={t('field.salePrice')}
            value={price}
            onChangeText={(text) => setField('price', text)}
            unit={currencySymbol(locale)}
          />
        ) : (
          <Field
            label={t('field.cost')}
            value={cost}
            onChangeText={(text) => setField('cost', text)}
            unit={currencySymbol(locale)}
          />
        )}

        {mode === 'costPrice' ? (
          <Field
            label={t('field.salePrice')}
            value={price}
            onChangeText={(text) => setField('price', text)}
            unit={currencySymbol(locale)}
          />
        ) : (
          <Field
            label={t('field.marginPercent')}
            value={margin}
            onChangeText={(text) => setField('margin', text)}
            unit="%"
          />
        )}

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={evaluation.caption}
              main={evaluation.main}
              rows={evaluation.rows}
              note={evaluation.note}
            />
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
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
}));

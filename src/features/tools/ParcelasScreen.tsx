import type Decimal from 'decimal.js';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';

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
import { parseAmount } from './parse';
import { toolType } from './typography';
import type { ParcelasMode } from './types';

const INSTALLMENT_OPTIONS = ['2', '3', '6', '12', '24'];

interface TableRow {
  month: number;
  payment: Decimal;
  interest: Decimal;
  balance: Decimal;
}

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
      table: TableRow[];
    };

export function ParcelasScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { mode, amount, installments, rate } = useToolDraft((state) => state.parcelas);
  const setMode = useToolDraft((state) => state.setParcelasMode);
  const setField = useToolDraft((state) => state.setParcelasField);
  const clear = useToolDraft((state) => state.clearParcelas);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);
  const [tableOpen, setTableOpen] = useState(false);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const amountValue = parseAmount(amount, decimalSeparator);
    if (!amountValue || amountValue.isNegative()) {
      return { kind: 'hint', message: t('parcelas.invalid') };
    }

    const countValue = parseAmount(installments, decimalSeparator);
    if (installments.trim().length > 0) {
      if (!countValue) return { kind: 'hint', message: t('parcelas.installmentsInvalid') };
      if (countValue.isZero() || countValue.isNegative()) {
        return { kind: 'hint', message: t('parcelas.installmentsZero') };
      }
      if (!countValue.isInteger()) {
        return { kind: 'hint', message: t('parcelas.installmentsInvalid') };
      }
    }
    if (!countValue) return { kind: 'hint', message: t('parcelas.invalid') };

    const parsedRate =
      mode === 'price' && rate.trim().length > 0
        ? parseAmount(rate, decimalSeparator)
        : new Numeric(0);
    if (mode === 'price' && (!parsedRate || parsedRate.isNegative())) {
      return { kind: 'hint', message: t('parcelas.rateNegative') };
    }
    const rateValue = parsedRate ?? new Numeric(0);

    const count = countValue.toNumber();
    const monthly = rateValue.div(100);
    const financed = amountValue;
    const withInterest = mode === 'price' && monthly.gt(0);

    let payment: Decimal;
    let total: Decimal;
    let interest: Decimal;
    let table: TableRow[] = [];

    if (withInterest) {
      const factor = new Numeric(1).plus(monthly).pow(-count);
      payment = financed.times(monthly).div(new Numeric(1).minus(factor));
      total = payment.times(count);
      interest = total.minus(financed);

      let balance = financed;
      for (let month = 1; month <= count; month += 1) {
        const monthInterest = balance.times(monthly);
        const amortization = payment.minus(monthInterest);
        let end = balance.minus(amortization);
        if (end.isNegative() && end.abs().lt(new Numeric('0.000001'))) {
          end = new Numeric(0);
        }
        table.push({ month, payment, interest: monthInterest, balance: end });
        balance = end;
      }
    } else {
      payment = financed.div(count);
      total = financed;
      interest = new Numeric(0);
    }

    const rows: { label: string; value: string }[] = [
      { label: t('parcelas.total'), value: formatMoney(total, locale) },
      { label: t('parcelas.interest'), value: formatMoney(interest, locale) },
    ];

    const label = `${formatMoney(financed, locale)} · ${count}x${
      withInterest ? ` · ${formatPercent(rateValue, locale)}` : ''
    }`;

    return {
      kind: 'result',
      caption: t('parcelas.installment'),
      main: formatMoney(payment, locale),
      value: formatMoney(payment, locale),
      label,
      rows,
      note: mode === 'price' && !withInterest ? t('parcelas.zeroRate') : undefined,
      formula: withInterest ? t('formula.parcelasPrice') : t('formula.parcelasSimple'),
      table,
    };
  }, [mode, amount, installments, rate, decimalSeparator, locale, t]);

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
    await addToHistory({ toolId: 'parcelas', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  const openTable = () => {
    Keyboard.dismiss();
    setTableOpen(true);
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.parcelas')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Chips
          neon
          options={[
            { value: 'simple', label: t('parcelas.simple') },
            { value: 'price', label: t('parcelas.price') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as ParcelasMode)}
        />

        <Field
          label={t('field.total')}
          value={amount}
          onChangeText={(text) => setField('amount', text)}
          unit={currencySymbol(locale)}
        />
        <Field
          label={t('field.installments')}
          value={installments}
          onChangeText={(text) => setField('installments', text)}
        />

        <View style={styles.quick}>
          <Chips
            neon
            options={INSTALLMENT_OPTIONS.map((value) => ({ value, label: `${value}x` }))}
            selected={installments}
            onSelect={(value) => setField('installments', value)}
          />
        </View>

        {mode === 'price' ? (
          <Field
            label={t('field.monthlyRate')}
            value={rate}
            onChangeText={(text) => setField('rate', text)}
            unit="%"
          />
        ) : null}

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

            {evaluation.table.length > 0 ? (
              <Pressable
                onPress={openTable}
                accessibilityRole="button"
                style={({ pressed }) => [styles.tableButton, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.tableButtonLabel}>{t('parcelas.table')} ›</Text>
              </Pressable>
            ) : null}

            <ActionBar neon onCopy={onCopy} onShare={onShare} onSave={onSave} />
            {feedback ? (
              <Text style={styles.feedback}>
                {feedback === 'saved' ? t('result.saved') : t('common.copied')}
              </Text>
            ) : null}
          </>
        ) : null}
      </ToolScroll>

      <Modal
        visible={tableOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setTableOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setTableOpen(false)} />
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{t('parcelas.tableTitle')}</Text>
            <Pressable
              onPress={() => setTableOpen(false)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.sheetClose, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.sheetCloseLabel}>{t('common.close')}</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {ready
              ? evaluation.table.map((row) => (
                  <View key={row.month} style={styles.tableRow}>
                    <Text style={styles.tableMonth}>{row.month}</Text>
                    <View style={styles.tableBody}>
                      <Text style={styles.tablePayment}>
                        {formatMoney(row.payment, locale)}
                      </Text>
                      <Text style={styles.tableMeta}>
                        {t('parcelas.interestPart')} {formatMoney(row.interest, locale)} ·{' '}
                        {t('parcelas.balance')} {formatMoney(row.balance, locale)}
                      </Text>
                    </View>
                  </View>
                ))
              : null}
          </ScrollView>
        </View>
      </Modal>
    </ToolScreen>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  quick: { marginTop: spacing.md, marginBottom: spacing.sm },
  tableButton: {
    marginTop: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.75),
    backgroundColor: withAlpha(colors.cyanShadow, 0.16),
    borderRadius: radius.sm,
  },
  tableButtonLabel: {
    ...toolType.action,
    color: colors.cyanSoft,
    textShadowColor: glow(colors.cyanDeep, 0.9),
    textShadowRadius: 9,
  },
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
  backdrop: { flex: 1, backgroundColor: withAlpha(colors.bg, 0.62) },
  sheet: {
    maxHeight: '70%',
    backgroundColor: colors.onAccent,
    borderTopWidth: 1,
    borderTopColor: withAlpha(colors.cyanDeep, 0.55),
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  sheetTitle: {
    ...toolType.listTitle,
    fontSize: 18,
    color: colors.cyan,
    flex: 1,
    textShadowColor: glow(colors.cyanDeep, 0.85),
    textShadowRadius: 9,
  },
  sheetClose: { minHeight: 44, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 8 },
  sheetCloseLabel: {
    ...toolType.label,
    color: colors.pink,
    textShadowColor: glow(colors.pinkDeep, 0.8),
    textShadowRadius: 8,
  },
  tableRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.22),
  },
  tableMonth: {
    ...toolType.label,
    color: colors.textMuted,
    width: 28,
    textAlign: 'right',
    paddingTop: 2,
  },
  tableBody: { flex: 1, minWidth: 0 },
  tablePayment: {
    ...toolType.formula,
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.75),
    textShadowRadius: 9,
  },
  tableMeta: {
    fontFamily: toolType.body.fontFamily,
    fontSize: 14,
    lineHeight: 19,
    color: colors.violet,
    marginTop: 3,
  },
}));

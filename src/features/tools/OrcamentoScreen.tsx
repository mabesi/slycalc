import type Decimal from 'decimal.js';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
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

const CATEGORIES = [
  { id: 'housing', key: 'orcamento.catHousing' },
  { id: 'utilities', key: 'orcamento.catUtilities' },
  { id: 'food', key: 'orcamento.catFood' },
  { id: 'transport', key: 'orcamento.catTransport' },
  { id: 'health', key: 'orcamento.catHealth' },
  { id: 'leisure', key: 'orcamento.catLeisure' },
  { id: 'other', key: 'orcamento.catOther' },
];

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      main: string;
      value: string;
      label: string;
      rows: { label: string; value: string }[];
      note?: string;
      noteTone?: 'info' | 'danger';
      formula: string;
    };


interface EntryRowProps {
  description: string;
  amount: string;
  onDescription: (text: string) => void;
  onAmount: (text: string) => void;
  placeholder: string;
  amountLabel: string;
  removeLabel: string;
  onRemove: () => void;
  currency: string;
}

function EntryRow({
  description,
  amount,
  onDescription,
  onAmount,
  placeholder,
  amountLabel,
  removeLabel,
  onRemove,
  currency,
}: EntryRowProps) {
  return (
    <View style={styles.entryRow}>
      <TextInput
        value={description}
        onChangeText={onDescription}
        accessibilityLabel={placeholder}
        autoCapitalize="sentences"
        maxLength={60}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.entryDescription}
        selectionColor={colors.accent}
      />
      <Text style={styles.entryArrow}>→</Text>
      <Text style={styles.entryCurrency}>{currency}</Text>
      <TextInput
        value={amount}
        onChangeText={onAmount}
        accessibilityLabel={amountLabel}
        keyboardType="decimal-pad"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
        style={styles.entryAmount}
        selectionColor={colors.accent}
      />
      <Pressable
        onPress={onRemove}
        accessibilityRole="button"
        accessibilityLabel={removeLabel}
        style={({ pressed }) => [styles.entryRemove, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.entryRemoveGlyph}>×</Text>
      </Pressable>
    </View>
  );
}

export function OrcamentoScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { incomes, cap, expenses } = useToolDraft((state) => state.orcamento);
  const setCap = useToolDraft((state) => state.setOrcamentoCap);
  const addIncome = useToolDraft((state) => state.addOrcamentoIncome);
  const removeIncome = useToolDraft((state) => state.removeOrcamentoIncome);
  const setIncome = useToolDraft((state) => state.setOrcamentoIncome);
  const addExpense = useToolDraft((state) => state.addOrcamentoExpense);
  const removeExpense = useToolDraft((state) => state.removeOrcamentoExpense);
  const setExpense = useToolDraft((state) => state.setOrcamentoExpense);
  const clear = useToolDraft((state) => state.clearOrcamento);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const parsedIncomes: Decimal[] = [];
    for (const item of incomes) {
      const amount = parseAmount(item.amount, decimalSeparator);
      if (!amount || amount.isNegative()) {
        return { kind: 'hint', message: t('orcamento.invalidIncome') };
      }
      parsedIncomes.push(amount);
    }
    const incomeValue = parsedIncomes.reduce((sum, value) => sum.plus(value), new Numeric(0));

    const capValue =
      cap.trim().length > 0 ? parseAmount(cap, decimalSeparator) : new Numeric(0);
    if (!capValue || capValue.isNegative()) {
      return { kind: 'hint', message: t('orcamento.invalidCap') };
    }

    const parsedExpenses: { amount: Decimal; category: string }[] = [];
    for (const expense of expenses) {
      const amount = parseAmount(expense.amount, decimalSeparator);
      if (!amount || amount.isNegative()) {
        return { kind: 'hint', message: t('orcamento.invalidExpense') };
      }
      parsedExpenses.push({ amount, category: expense.category });
    }

    const total = parsedExpenses.reduce((sum, item) => sum.plus(item.amount), new Numeric(0));
    const balance = incomeValue.minus(total);
    const capBase = capValue.gt(0) ? capValue : incomeValue;
    const commitment = capBase.gt(0) ? total.div(capBase).times(100) : null;

    const byCategory = new Map<string, Decimal>();
    for (const expense of parsedExpenses) {
      const current = byCategory.get(expense.category) ?? new Numeric(0);
      byCategory.set(expense.category, current.plus(expense.amount));
    }
    let biggestCategory: string | null = null;
    let biggestAmount = new Numeric(0);
    for (const [category, amount] of byCategory) {
      if (amount.gt(biggestAmount)) {
        biggestAmount = amount;
        biggestCategory = category;
      }
    }

    const rows: { label: string; value: string }[] = [
      { label: t('orcamento.totalIncome'), value: formatMoney(incomeValue, locale) },
      { label: t('orcamento.totalExpenses'), value: formatMoney(total, locale) },
    ];
    if (commitment) {
      rows.push({ label: t('orcamento.committed'), value: formatPercent(commitment, locale) });
    }
    if (biggestCategory) {
      const category = CATEGORIES.find((item) => item.id === biggestCategory);
      rows.push({
        label: t('orcamento.biggest'),
        value: category ? t(category.key) : biggestCategory,
      });
    }

    const main = formatMoney(balance, locale);
    return {
      kind: 'result',
      main,
      value: main,
      label: `${formatMoney(incomeValue, locale)} − ${formatMoney(total, locale)}`,
      rows,
      note: balance.isNegative() ? t('orcamento.negative') : undefined,
      noteTone: balance.isNegative() ? 'danger' : 'info',
      formula: t('formula.orcamento'),
    };
  }, [incomes, cap, expenses, decimalSeparator, locale, t]);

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
    await addToHistory({ toolId: 'orcamento', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.orcamento')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Text style={styles.sectionTitle}>{t('orcamento.incomes')}</Text>

        {incomes.map((item, index) => (
          <EntryRow
            key={index}
            description={item.description}
            amount={item.amount}
            onDescription={(text) => setIncome(index, 'description', text)}
            onAmount={(text) => setIncome(index, 'amount', text)}
            placeholder={t('orcamento.incomePlaceholder')}
            amountLabel={t('field.value')}
            removeLabel={t('common.remove')}
            onRemove={() => removeIncome(index)}
            currency={currencySymbol(locale)}
          />
        ))}

        <Pressable
          onPress={addIncome}
          accessibilityRole="button"
          accessibilityLabel={t('orcamento.addIncome')}
          style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.addLabel}>+ {t('orcamento.addIncome')}</Text>
        </Pressable>

        <Field
          label={t('field.cap')}
          value={cap}
          onChangeText={setCap}
          unit={currencySymbol(locale)}
        />

        <Text style={styles.sectionTitle}>{t('orcamento.expenses')}</Text>

        {expenses.map((expense, index) => (
          <View key={index} style={styles.expenseBlock}>
            <EntryRow
              description={expense.description}
              amount={expense.amount}
              onDescription={(text) => setExpense(index, 'description', text)}
              onAmount={(text) => setExpense(index, 'amount', text)}
              placeholder={t('orcamento.descriptionPlaceholder')}
              amountLabel={t('field.value')}
              removeLabel={t('common.remove')}
              onRemove={() => removeExpense(index)}
              currency={currencySymbol(locale)}
            />
            <Chips
              neon
              scroll
              compact
              options={CATEGORIES.map((category) => ({
                value: category.id,
                label: t(category.key),
              }))}
              selected={expense.category}
              onSelect={(value) => setExpense(index, 'category', value)}
            />
          </View>
        ))}

        <Pressable
          onPress={addExpense}
          accessibilityRole="button"
          accessibilityLabel={t('orcamento.add')}
          style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.addLabel}>+ {t('orcamento.add')}</Text>
        </Pressable>

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={t('orcamento.balance')}
              main={evaluation.main}
              rows={evaluation.rows}
              note={evaluation.note}
              noteTone={evaluation.noteTone}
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
  sectionTitle: {
    ...toolType.section,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.25),
  },
  entryDescription: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.syne,
    fontSize: 16,
    color: colors.violetSoft,
    paddingVertical: 8,
  },
  entryArrow: { color: colors.cyan, fontSize: 16 },
  entryCurrency: { ...toolType.label, fontSize: 15, color: colors.textSecondary },
  entryAmount: {
    width: 100,
    textAlign: 'right',
    fontFamily: fonts.monoMedium,
    fontSize: 18,
    color: colors.gold,
    paddingVertical: 8,
  },
  entryRemove: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.6),
    backgroundColor: withAlpha(colors.violetShadow, 0.18),
  },
  entryRemoveGlyph: { fontFamily: fonts.monoMedium, fontSize: 18, lineHeight: 22, color: colors.pink },
  expenseBlock: { marginBottom: spacing.sm },
  addButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  addLabel: {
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
}));

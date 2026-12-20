import type Decimal from 'decimal.js';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, spacing, glow } from '@/theme/tokens';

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
import { formatDateTimeInput, maskDateTime, parseDateTime } from './datetime';
import { useToolDraft } from './draftStore';
import { currencySymbol, formatMoney, formatPercent } from './format';
import { parseAmount } from './parse';
import { toolType } from './typography';

const TIP_OPTIONS = ['0', '10', '12', '15'];

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      caption: string;
      main: string;
      value: string;
      label: string;
      rows: { label: string; value: string }[];
      formula: string;
    };

export function DivisaoScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { total, people, tip, entries, cover, other, place, datetime, parts } = useToolDraft(
    (state) => state.divisao,
  );
  const setField = useToolDraft((state) => state.setDivisaoField);
  const addPart = useToolDraft((state) => state.addDivisaoPart);
  const removePart = useToolDraft((state) => state.removeDivisaoPart);
  const setPart = useToolDraft((state) => state.setDivisaoPart);
  const clear = useToolDraft((state) => state.clearDivisao);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);
  const initializedDate = useRef(false);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  useEffect(() => {
    if (initializedDate.current) return;
    initializedDate.current = true;
    if (!datetime) setField('datetime', formatDateTimeInput(new Date(), locale));
  }, [datetime, locale, setField]);

  const peopleValue = parseAmount(people, decimalSeparator);
  const peopleCount =
    peopleValue && peopleValue.isInteger() && peopleValue.gte(1) ? peopleValue.toNumber() : 0;
  const canAddPart = peopleCount > parts.length;
  const occurredAt = parseDateTime(datetime, locale);
  const dateInvalid = datetime.trim().length > 0 && occurredAt === null;

  const evaluation = useMemo<Evaluation>(() => {
    const peopleNumber = parseAmount(people, decimalSeparator);
    if (people.trim().length > 0) {
      if (!peopleNumber) return { kind: 'hint', message: t('division.peopleInvalid') };
      if (peopleNumber.isZero() || peopleNumber.isNegative()) {
        return { kind: 'hint', message: t('division.peopleZero') };
      }
      if (!peopleNumber.isInteger()) {
        return { kind: 'hint', message: t('division.peopleInvalid') };
      }
    }

    const totalValue = parseAmount(total, decimalSeparator);
    const tipValue = tip.trim().length > 0 ? parseAmount(tip, decimalSeparator) : new Numeric(0);
    const entriesValue =
      entries.trim().length > 0 ? parseAmount(entries, decimalSeparator) : new Numeric(0);
    const coverValue =
      cover.trim().length > 0 ? parseAmount(cover, decimalSeparator) : new Numeric(0);
    const otherValue =
      other.trim().length > 0 ? parseAmount(other, decimalSeparator) : new Numeric(0);
    if (
      !totalValue ||
      totalValue.isNegative() ||
      !peopleNumber ||
      !tipValue ||
      tipValue.isNegative() ||
      !entriesValue ||
      entriesValue.isNegative() ||
      !coverValue ||
      coverValue.isNegative() ||
      !otherValue ||
      otherValue.isNegative()
    ) {
      return { kind: 'hint', message: t('division.invalid') };
    }

    const extrasTotal = entriesValue.plus(coverValue).plus(otherValue);

    const count = peopleNumber.toNumber();

    const partValues: Decimal[] = [];
    for (const part of parts) {
      const value = parseAmount(part, decimalSeparator);
      if (!value || !value.isPositive()) {
        return { kind: 'hint', message: t('division.invalidPart') };
      }
      partValues.push(value);
    }

    if (partValues.length > count) {
      return { kind: 'hint', message: t('division.partsOverPeople') };
    }

    const tipAmount = totalValue.times(tipValue.div(100));
    const totalWithTip = totalValue.plus(extrasTotal).plus(tipAmount);

    const partsTotal = partValues.reduce((sum, value) => sum.plus(value), new Numeric(0));
    if (partsTotal.gt(totalWithTip)) {
      return { kind: 'hint', message: t('division.partsExceed') };
    }

    const remaining = totalWithTip.minus(partsTotal);
    const remainingPeople = count - partValues.length;
    if (remainingPeople === 0 && remaining.gt(0)) {
      return { kind: 'hint', message: t('division.noRemainingPeople') };
    }

    const peopleLabel = (amount: number) =>
      amount === 1 ? t('division.onePerson') : t('division.nPeople', { n: amount });

    const rows: { label: string; value: string }[] = [];
    partValues.forEach((value, index) => {
      rows.push({
        label: t('division.part', { n: index + 1 }),
        value: formatMoney(value, locale),
      });
    });

    let main: string;
    let caption: string;

    if (remainingPeople > 0) {
      const cents = remaining.times(100).toDecimalPlaces(0, Numeric.ROUND_HALF_UP);
      const baseCents = cents.div(remainingPeople).floor();
      const remainder = cents.minus(baseCents.times(remainingPeople));
      const baseAmount = baseCents.div(100);
      const higherAmount = baseCents.plus(remainder.gt(0) ? 1 : 0).div(100);

      main = formatMoney(baseAmount, locale);
      caption =
        partValues.length > 0 ? t('division.remainingPerPerson') : t('division.perPerson');

      if (remainder.gt(0)) {
        const higherCount = remainder.toNumber();
        rows.push({
          label: peopleLabel(higherCount),
          value: formatMoney(higherAmount, locale),
        });
        const baseCount = remainingPeople - higherCount;
        if (baseCount > 0) {
          rows.push({
            label: peopleLabel(baseCount),
            value: formatMoney(baseAmount, locale),
          });
        }
      } else if (partValues.length > 0) {
        rows.push({
          label: peopleLabel(remainingPeople),
          value: formatMoney(baseAmount, locale),
        });
      }

    } else {
      main = formatMoney(totalWithTip, locale);
      caption = t('division.totalBill');
    }

    if (remainingPeople > 0 && (partValues.length > 0 || tipValue.gt(0) || extrasTotal.gt(0))) {
      rows.push({ label: t('division.totalBill'), value: formatMoney(totalWithTip, locale) });
    }
    if (tipValue.gt(0)) {
      rows.push({ label: t('division.tipValue'), value: formatMoney(tipAmount, locale) });
    }

    const partsLabel =
      partValues.length > 0
        ? ` · ${partValues.length} ${
            partValues.length === 1 ? t('division.partOne') : t('division.partsShort')
          }`
        : '';
    const label = `${formatMoney(totalWithTip, locale)} ÷ ${count}${partsLabel}${
      tipValue.gt(0) ? ` · ${formatPercent(tipValue, locale)}` : ''
    }`;

    return {
      kind: 'result',
      caption,
      main,
      value: main,
      label,
      rows,
      formula: t('formula.division'),
    };
  }, [total, people, tip, entries, cover, other, parts, decimalSeparator, locale, t]);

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
    await addToHistory({
      toolId: 'divisao',
      value: evaluation.value,
      label: evaluation.label,
      place: place.trim() || undefined,
      occurredAt: occurredAt ?? undefined,
    });
    setFeedback('saved');
  };

  const adjustPeople = (delta: number) => {
    const raw = people.trim();
    if (raw.length === 0) {
      if (delta > 0) setField('people', '1');
      return;
    }
    const current = parseAmount(raw, decimalSeparator);
    if (!current || !current.isInteger()) return;
    const next = current.plus(delta);
    setField('people', (next.lt(1) ? new Numeric(1) : next).toFixed(0));
  };

  const onClear = () => {
    clear();
    setField('datetime', formatDateTimeInput(new Date(), locale));
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.divisao')}
        action={{ label: t('common.clear'), onPress: onClear }}
      />
      <ToolScroll>
        <Text style={[styles.sectionTitle, styles.firstSection]}>
          {t('division.sectionContext')}
        </Text>
        <Field
          label={t('field.place')}
          value={place}
          onChangeText={(text) => setField('place', text)}
          keyboardType="default"
          autoCapitalize="words"
          maxLength={60}
          placeholder={t('field.placePlaceholder')}
          inputStyle={styles.placeInput}
        />
        <Field
          label={t('field.datetime')}
          value={datetime}
          onChangeText={(text) => setField('datetime', maskDateTime(text))}
          keyboardType="numeric"
          maxLength={16}
          inputStyle={styles.dateInput}
        />
        {dateInvalid ? <Text style={styles.fieldError}>{t('division.invalidDateTime')}</Text> : null}
        <Field
          label={t('field.people')}
          value={people}
          onChangeText={(text) => setField('people', text)}
          onDecrement={() => adjustPeople(-1)}
          onIncrement={() => adjustPeople(1)}
          decrementLabel={t('division.decrementPeople')}
          incrementLabel={t('division.incrementPeople')}
        />

        <Text style={styles.sectionTitle}>{t('division.sectionExtras')}</Text>
        <Field
          label={t('field.entries')}
          value={entries}
          onChangeText={(text) => setField('entries', text)}
          unit={currencySymbol(locale)}
        />
        <Field
          label={t('field.cover')}
          value={cover}
          onChangeText={(text) => setField('cover', text)}
          unit={currencySymbol(locale)}
        />
        <Field
          label={t('field.other')}
          value={other}
          onChangeText={(text) => setField('other', text)}
          unit={currencySymbol(locale)}
        />
        <Text style={styles.extrasHint}>{t('division.extrasHint')}</Text>

        <Text style={styles.sectionTitle}>{t('division.sectionConsumption')}</Text>
        <Field
          label={t('field.consumption')}
          value={total}
          onChangeText={(text) => setField('total', text)}
          unit={currencySymbol(locale)}
        />
        <Field
          label={t('field.tip')}
          value={tip}
          onChangeText={(text) => setField('tip', text)}
          unit="%"
        />

        <View style={styles.quick}>
          <Chips
            neon
            options={TIP_OPTIONS.map((value) => ({ value, label: `${value}%` }))}
            selected={tip}
            onSelect={(value) => setField('tip', value)}
          />
        </View>

        {peopleCount > 0 ? (
          <View style={styles.partsSection}>
            <View style={styles.partsHeader}>
              <Text style={styles.partsTitle}>{t('division.partsTitle')}</Text>
              <Pressable
                onPress={addPart}
                disabled={!canAddPart}
                accessibilityRole="button"
                accessibilityLabel={t('division.addPart')}
                style={({ pressed }) => [
                  styles.addPart,
                  !canAddPart && styles.addPartDisabled,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text style={styles.addPartLabel}>+ {t('division.addPart')}</Text>
              </Pressable>
            </View>

            {parts.map((part, index) => (
              <Field
                key={index}
                label={t('division.part', { n: index + 1 })}
                value={part}
                onChangeText={(text) => setPart(index, text)}
                unit={currencySymbol(locale)}
                onRemove={() => removePart(index)}
                removeLabel={t('common.remove')}
              />
            ))}

            {parts.length > 0 ? (
              <Text style={styles.partsHint}>{t('division.partsHint')}</Text>
            ) : null}
          </View>
        ) : null}

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={evaluation.caption}
              main={evaluation.main}
              rows={evaluation.rows}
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
  quick: { marginTop: spacing.md },
  placeInput: {
    fontFamily: fonts.syne,
    fontSize: 16,
    textAlign: 'left',
    flexShrink: 1,
    maxWidth: 190,
  },
  dateInput: { fontSize: 17, flexShrink: 1, maxWidth: 230 },
  sectionTitle: {
    ...toolType.section,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  firstSection: { marginTop: 0 },
  extrasHint: {
    ...toolType.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.violet,
    marginTop: spacing.sm,
  },
  partsSection: { marginTop: spacing.md },
  partsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  partsTitle: {
    ...toolType.section,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
  },
  addPart: { minHeight: 44, justifyContent: 'center', paddingVertical: 10, paddingLeft: 8, paddingRight: 4 },
  addPartDisabled: { opacity: 0.5 },
  addPartLabel: {
    ...toolType.action,
    color: colors.cyanSoft,
    textShadowColor: glow(colors.cyanDeep, 0.9),
    textShadowRadius: 9,
  },
  partsHint: {
    ...toolType.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.violet,
    marginTop: spacing.sm,
  },
  fieldError: {
    ...toolType.body,
    fontSize: 14,
    color: colors.danger,
    marginTop: spacing.sm,
  },
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
}));

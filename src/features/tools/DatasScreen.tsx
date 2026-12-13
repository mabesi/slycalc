import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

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
import { formatDate, maskDate, parseDate } from './datetime';
import { useToolDraft } from './draftStore';
import { formatNumber } from './format';
import { parsePositive } from './parse';
import { toolType } from './typography';
import type { DatasMode, DateSign, DateUnit } from './types';

const MS_DAY = 86400000;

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

function diffYMD(start: Date, end: Date) {
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  let days = end.getDate() - start.getDate();
  if (days < 0) {
    months -= 1;
    const previousMonthDays = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
    days += previousMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

function addMonthsClamped(base: Date, months: number) {
  const target = new Date(base.getFullYear(), base.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clamped = base.getDate() > lastDay;
  target.setDate(Math.min(base.getDate(), lastDay));
  return { date: target, clamped };
}

export function DatasScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { mode, start, end, date, amount, unit, sign, birth, reference } = useToolDraft(
    (state) => state.datas,
  );
  const setMode = useToolDraft((state) => state.setDatasMode);
  const setField = useToolDraft((state) => state.setDatasField);
  const setUnit = useToolDraft((state) => state.setDatasUnit);
  const setSign = useToolDraft((state) => state.setDatasSign);
  const clear = useToolDraft((state) => state.clearDatas);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const countLabel = (count: number, one: string, many: string) =>
      `${count} ${t(count === 1 ? one : many)}`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (mode === 'difference') {
      const startValue = parseDate(start, locale);
      const endValue = parseDate(end, locale);
      if (!startValue || !endValue) {
        return { kind: 'hint', message: t('datas.invalidDate') };
      }
      const startDate = new Date(startValue);
      const endDate = new Date(endValue);
      const days = Math.round(Math.abs(endValue - startValue) / MS_DAY);
      const weeks = days / 7;
      const months = days / 30.4375;

      return {
        kind: 'result',
        caption: t('datas.differenceResult'),
        main: countLabel(days, 'datas.dayOne', 'datas.dayMany'),
        value: String(days),
        label: `${formatDate(startValue, locale)} → ${formatDate(endValue, locale)}`,
        rows: [
          { label: t('datas.weeksResult'), value: formatNumber(String(weeks), locale, 1) },
          { label: t('datas.monthsResult'), value: formatNumber(String(months), locale, 1) },
          { label: t('field.startDate'), value: formatDate(startDate.getTime(), locale) },
          { label: t('field.endDate'), value: formatDate(endDate.getTime(), locale) },
        ],
        formula: t('formula.datasDifference'),
      };
    }

    if (mode === 'add') {
      const baseValue = parseDate(date, locale);
      const amountValue = parsePositive(amount, decimalSeparator);
      if (!baseValue) return { kind: 'hint', message: t('datas.invalidDate') };
      if (!amountValue || !amountValue.isInteger()) {
        return { kind: 'hint', message: t('datas.invalidAmount') };
      }

      const count = amountValue.toNumber();
      const baseDate = new Date(baseValue);
      let resultDate: Date;
      let note: string | undefined;
      if (unit === 'months') {
        const delta = sign === 'add' ? count : -count;
        const result = addMonthsClamped(baseDate, delta);
        resultDate = result.date;
        if (result.clamped) note = t('datas.monthClamped');
      } else {
        const days = count * (unit === 'weeks' ? 7 : 1);
        const delta = sign === 'add' ? days : -days;
        resultDate = new Date(baseDate.getTime() + delta * MS_DAY);
      }

      const unitLabel = t(
        unit === 'days' ? 'datas.days' : unit === 'weeks' ? 'datas.weeks' : 'datas.months',
      );
      return {
        kind: 'result',
        caption: t('datas.resultDate'),
        main: formatDate(resultDate.getTime(), locale),
        value: formatDate(resultDate.getTime(), locale),
        label: `${formatDate(baseValue, locale)} ${sign === 'add' ? '+' : '−'} ${count} ${unitLabel}`,
        rows: [
          { label: t('field.baseDate'), value: formatDate(baseValue, locale) },
          {
            label: t('field.amount'),
            value: `${sign === 'add' ? '+' : '−'} ${count} ${unitLabel}`,
          },
        ],
        note,
        formula: t('formula.datasAdd'),
      };
    }

    const birthValue = parseDate(birth, locale);
    const referenceValue = reference.trim().length > 0 ? parseDate(reference, locale) : today.getTime();
    if (!birthValue || !referenceValue) {
      return { kind: 'hint', message: t('datas.invalidDate') };
    }
    if (referenceValue < birthValue) {
      return { kind: 'hint', message: t('datas.invalidAge') };
    }

    const birthDate = new Date(birthValue);
    const referenceDate = new Date(referenceValue);
    const { years, months, days } = diffYMD(birthDate, referenceDate);
    const totalDays = Math.round((referenceValue - birthValue) / MS_DAY);

    return {
      kind: 'result',
      caption: t('datas.ageResult'),
      main: countLabel(years, 'datas.yearOne', 'datas.yearMany'),
      value: String(years),
      label: `${formatDate(birthValue, locale)} → ${formatDate(referenceValue, locale)}`,
      rows: [
        { label: t('datas.monthsResult'), value: countLabel(months, 'datas.monthOne', 'datas.monthMany') },
        { label: t('datas.days'), value: countLabel(days, 'datas.dayOne', 'datas.dayMany') },
        { label: t('datas.totalDays'), value: String(totalDays) },
      ],
      formula: t('formula.datasAge'),
    };
  }, [mode, start, end, date, amount, unit, sign, birth, reference, locale, decimalSeparator, t]);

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
    await addToHistory({ toolId: 'datas', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.datas')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Chips
          neon
          options={[
            { value: 'difference', label: t('datas.difference') },
            { value: 'add', label: t('datas.add') },
            { value: 'age', label: t('datas.age') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as DatasMode)}
        />

        {mode === 'difference' ? (
          <>
            <Field
              label={t('field.startDate')}
              value={start}
              onChangeText={(text) => setField('start', maskDate(text))}
              keyboardType="numeric"
              maxLength={10}
              placeholder={t('datas.datePlaceholder')}
              inputStyle={styles.dateInput}
            />
            <Field
              label={t('field.endDate')}
              value={end}
              onChangeText={(text) => setField('end', maskDate(text))}
              keyboardType="numeric"
              maxLength={10}
              placeholder={t('datas.datePlaceholder')}
              inputStyle={styles.dateInput}
            />
          </>
        ) : mode === 'add' ? (
          <>
            <Field
              label={t('field.baseDate')}
              value={date}
              onChangeText={(text) => setField('date', maskDate(text))}
              keyboardType="numeric"
              maxLength={10}
              placeholder={t('datas.datePlaceholder')}
              inputStyle={styles.dateInput}
            />
            <Field
              label={t('field.amount')}
              value={amount}
              onChangeText={(text) => setField('amount', text)}
            />
            <View style={styles.chips}>
              <Chips
                neon
                options={[
                  { value: 'days', label: t('datas.days') },
                  { value: 'weeks', label: t('datas.weeks') },
                  { value: 'months', label: t('datas.months') },
                ]}
                selected={unit}
                onSelect={(value) => setUnit(value as DateUnit)}
              />
            </View>
            <Chips
              neon
              options={[
                { value: 'add', label: t('datas.sum') },
                { value: 'subtract', label: t('datas.subtract') },
              ]}
              selected={sign}
              onSelect={(value) => setSign(value as DateSign)}
            />
          </>
        ) : (
          <>
            <Field
              label={t('field.birthDate')}
              value={birth}
              onChangeText={(text) => setField('birth', maskDate(text))}
              keyboardType="numeric"
              maxLength={10}
              placeholder={t('datas.datePlaceholder')}
              inputStyle={styles.dateInput}
            />
            <Field
              label={t('field.referenceDate')}
              value={reference}
              onChangeText={(text) => setField('reference', maskDate(text))}
              keyboardType="numeric"
              maxLength={10}
              placeholder={t('datas.today')}
              inputStyle={styles.dateInput}
            />
          </>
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
  dateInput: { fontSize: 18, flexShrink: 1, maxWidth: 210 },
  chips: { marginTop: spacing.sm },
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
}));

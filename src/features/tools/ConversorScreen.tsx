import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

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
import { CATEGORIES, convert, getCategory, unitLabel } from './conversor';
import { useToolDraft } from './draftStore';
import { formatDateTime } from './datetime';
import { formatNumber } from './format';
import { CurrencyPicker } from './CurrencyPicker';
import { fetchRates, isRateStale, readCachedRates, type RateCache } from './rates';
import { parseAmount, parsePositive } from './parse';
import { toolType } from './typography';
import type { CategoryId } from './conversor';

const QUICK_CURRENCIES = [
  { code: 'BRL', flag: '🇧🇷' },
  { code: 'USD', flag: '🇺🇸' },
  { code: 'EUR', flag: '🇪🇺' },
  { code: 'GBP', flag: '🇬🇧' },
];

function QuickCurrencies({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (code: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <View style={styles.quickCurrencies}>
      {QUICK_CURRENCIES.map((currency) => {
        const active = currency.code === selected;
        return (
          <Pressable
            key={currency.code}
            onPress={() => onSelect(currency.code)}
            accessibilityRole="button"
            accessibilityLabel={`${currency.code} · ${t(`currency.${currency.code}`)}`}
            accessibilityState={{ selected: active }}
            style={({ pressed }) => [
              styles.quickCurrency,
              active && styles.quickCurrencyActive,
              pressed && { opacity: 0.65 },
            ]}
          >
            <Text style={styles.quickFlag}>{currency.flag}</Text>
            <Text style={[styles.quickCode, active && styles.quickCodeActive]}>
              {currency.code}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      main: string;
      value: string;
      label: string;
      note?: string;
      rows: { label: string; value: string }[];
      formula: string;
    };

export function ConversorScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { category, from, to, value, rate } = useToolDraft((state) => state.conversor);
  const setCategory = useToolDraft((state) => state.setConversorCategory);
  const setField = useToolDraft((state) => state.setConversorField);
  const swap = useToolDraft((state) => state.swapConversor);
  const clear = useToolDraft((state) => state.clearConversor);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);
  const [quote, setQuote] = useState<RateCache | null>(null);
  const [quotePair, setQuotePair] = useState<{ base: string; quote: string } | null>(null);
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);
  const rateRef = useRef(rate);
  const [picker, setPicker] = useState<'from' | 'to' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const definition = getCategory(category);
  const fromUnit = definition.units.find((unit) => unit.id === from) ?? definition.units[0];
  const toUnit = definition.units.find((unit) => unit.id === to) ?? definition.units[1];
  const fromLabel = definition.kind === 'currency' ? fromUnit.id : unitLabel(fromUnit, t);
  const toLabel = definition.kind === 'currency' ? toUnit.id : unitLabel(toUnit, t);
  useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  const categoryLabel = t(definition.labelKey);
  const quoteMatches =
    definition.kind === 'currency' &&
    quotePair?.base === from &&
    quotePair?.quote === to &&
    quote !== null;

  useEffect(() => {
    if (definition.kind !== 'currency') {
      setQuote(null);
      setQuotePair(null);
      setRateError(null);
      return;
    }

    let active = true;
    (async () => {
      const cached = await readCachedRates(from);
      if (!active || !cached) return;
      const cachedRate = cached.rates[to];
      if (typeof cachedRate !== 'number') return;

      const currentRate = parseAmount(rateRef.current, decimalSeparator);
      const matchesCache =
        currentRate !== null && currentRate.minus(cachedRate).abs().lt(new Numeric('0.000001'));

      if (!rateRef.current.trim()) {
        setField('rate', formatNumber(new Numeric(cachedRate), locale, 6));
        setQuote(cached);
        setQuotePair({ base: from, quote: to });
      } else if (matchesCache) {
        setQuote(cached);
        setQuotePair({ base: from, quote: to });
      }
    })();

    return () => {
      active = false;
    };
  }, [category, from, to, locale, decimalSeparator, definition.kind, setField]);

  const evaluation = useMemo<Evaluation>(() => {
    const amount = parseAmount(value, decimalSeparator);
    if (!amount) return { kind: 'hint', message: t('conversor.invalid') };

    if (definition.kind === 'currency') {
      const rateValue = parsePositive(rate, decimalSeparator);
      if (!rateValue) return { kind: 'hint', message: t('conversor.invalidRate') };

      const result = amount.times(rateValue);
      const main = `${formatNumber(result, locale, 2)} ${toLabel}`;
      const source = `${formatNumber(amount, locale, 2)} ${fromLabel}`;
      return {
        kind: 'result',
        main,
        value: main,
        label: `${source} → ${toLabel} · ${formatNumber(rateValue, locale, 6)}`,
        rows: [
          { label: t('conversor.from'), value: source },
          {
            label: t('conversor.rate'),
            value: `1 ${fromLabel} = ${formatNumber(rateValue, locale, 6)} ${toLabel}`,
          },
          { label: t('conversor.category'), value: categoryLabel },
        ],
        note: quoteMatches ? undefined : t('conversor.manualRate'),
        formula: t('formula.conversorCurrency'),
      };
    }

    const result = convert(amount, fromUnit, toUnit, definition);
    const main = `${formatNumber(result, locale)} ${toLabel}`;
    const source = `${formatNumber(amount, locale)} ${fromLabel}`;

    return {
      kind: 'result',
      main,
      value: main,
      label: `${source} → ${toLabel}`,
      rows: [
        { label: t('conversor.from'), value: source },
        { label: t('conversor.category'), value: categoryLabel },
      ],
      formula:
        definition.kind === 'temperature'
          ? t('formula.conversorTemperature')
          : t('formula.conversor'),
    };
  }, [value, fromUnit, toUnit, definition, categoryLabel, fromLabel, toLabel, locale, decimalSeparator, quoteMatches, t]);

  const ready = evaluation.kind === 'result';
  const shareText = ready ? `${evaluation.label} = ${evaluation.main}` : '';

  const onSwap = () => {
    if (definition.kind === 'currency') {
      const rateValue = parsePositive(rate, decimalSeparator);
      if (rateValue) {
        setField('rate', formatNumber(new Numeric(1).div(rateValue), locale, 6));
      }
      setQuote(null);
      setQuotePair(null);
      setRateError(null);
    }
    swap();
  };

  const onSelectUnit = (field: 'from' | 'to', next: string) => {
    const current = field === 'from' ? from : to;
    if (next === current) return;
    setField(field, next);
    if (definition.kind === 'currency') {
      setField('rate', '');
      setQuote(null);
      setQuotePair(null);
      setRateError(null);
    }
  };

  const onChangeRate = (text: string) => {
    setField('rate', text);
    setQuote(null);
    setQuotePair(null);
    setRateError(null);
  };

  const onFetchRate = async () => {
    if (rateLoading) return;
    setRateLoading(true);
    setRateError(null);
    try {
      const cache = await fetchRates(from, [to]);
      const value = cache.rates[to];
      if (typeof value !== 'number') {
        setRateError(t('conversor.noPair'));
        return;
      }
      setField('rate', formatNumber(new Numeric(value), locale, 6));
      setQuote(cache);
      setQuotePair({ base: from, quote: to });
    } catch {
      const cached = await readCachedRates(from);
      const value = cached?.rates[to];
      if (cached && typeof value === 'number') {
        setField('rate', formatNumber(new Numeric(value), locale, 6));
        setQuote(cached);
        setQuotePair({ base: from, quote: to });
        setRateError(t('conversor.cachedRate'));
      } else {
        setRateError(t('conversor.offlineRate'));
      }
    } finally {
      setRateLoading(false);
    }
  };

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
    await addToHistory({ toolId: 'conversores', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.conversores')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Text style={[styles.sectionTitle, styles.firstSection]}>{t('conversor.category')}</Text>
        <Chips
          neon
          wrap
          options={CATEGORIES.map((item) => ({ value: item.id, label: t(item.labelKey) }))}
          selected={category}
          onSelect={(next) => setCategory(next as CategoryId)}
        />

        <Field
          label={t('field.value')}
          value={value}
          onChangeText={(text) => setField('value', text)}
        />

        <Text style={styles.sectionTitle}>{t('conversor.from')}</Text>
        {definition.kind === 'currency' ? (
          <>
          <Pressable
            onPress={() => setPicker('from')}
            accessibilityRole="button"
            accessibilityLabel={t('conversor.selectCurrency')}
            style={({ pressed }) => [styles.currencyField, pressed && { opacity: 0.65 }]}
          >
            <View style={styles.currencyBody}>
              <Text style={styles.currencyCode}>{fromUnit.id}</Text>
              <Text style={styles.currencyName}>{unitLabel(fromUnit, t)}</Text>
            </View>
            <Text style={styles.currencyChevron}>▾</Text>
          </Pressable>
          <QuickCurrencies
            selected={fromUnit.id}
            onSelect={(code) => onSelectUnit('from', code)}
          />
          </>
        ) : (
          <Chips
            neon
            wrap
            options={definition.units.map((unit) => ({ value: unit.id, label: unitLabel(unit, t) }))}
            selected={fromUnit.id}
            onSelect={(next) => onSelectUnit('from', next)}
          />
        )}

        <Pressable
          onPress={onSwap}
          accessibilityRole="button"
          accessibilityLabel={t('conversor.swap')}
          style={({ pressed }) => [styles.swapButton, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.swapLabel}>⇄ {t('conversor.swap')}</Text>
        </Pressable>

        <Text style={styles.sectionTitle}>{t('conversor.to')}</Text>
        {definition.kind === 'currency' ? (
          <>
          <Pressable
            onPress={() => setPicker('to')}
            accessibilityRole="button"
            accessibilityLabel={t('conversor.selectCurrency')}
            style={({ pressed }) => [styles.currencyField, pressed && { opacity: 0.65 }]}
          >
            <View style={styles.currencyBody}>
              <Text style={styles.currencyCode}>{toUnit.id}</Text>
              <Text style={styles.currencyName}>{unitLabel(toUnit, t)}</Text>
            </View>
            <Text style={styles.currencyChevron}>▾</Text>
          </Pressable>
          <QuickCurrencies
            selected={toUnit.id}
            onSelect={(code) => onSelectUnit('to', code)}
          />
          </>
        ) : (
          <Chips
            neon
            wrap
            options={definition.units.map((unit) => ({ value: unit.id, label: unitLabel(unit, t) }))}
            selected={toUnit.id}
            onSelect={(next) => onSelectUnit('to', next)}
          />
        )}

        {definition.kind === 'currency' ? (
          <>
            <Field
              label={t('conversor.rate')}
              value={rate}
              onChangeText={onChangeRate}
            />
            <Text style={styles.rateHint}>
              {`1 ${fromLabel} = ${rate.trim() || '?'} ${toLabel}`}
            </Text>
            <Pressable
              onPress={onFetchRate}
              disabled={rateLoading}
              accessibilityRole="button"
              accessibilityLabel={t('conversor.fetchRate')}
              style={({ pressed }) => [
                styles.fetchButton,
                (pressed || rateLoading) && { opacity: 0.6 },
              ]}
            >
              <Text style={styles.fetchLabel}>
                {rateLoading ? t('conversor.fetching') : t('conversor.fetchRate')}
              </Text>
            </Pressable>
            {quoteMatches && quote ? (
              <View style={styles.quoteRow}>
                <Text style={styles.quoteText}>
                  {t('conversor.quoteFrom', {
                    date: formatDateTime(quote.quotedAt, locale),
                    source: quote.source,
                  })}
                </Text>
                {isRateStale(quote) ? (
                  <Text style={styles.staleBadge}>{t('conversor.stale')}</Text>
                ) : null}
              </View>
            ) : null}
            {rateError ? <Text style={styles.rateError}>{rateError}</Text> : null}
          </>
        ) : null}

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={t('conversor.result')}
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

      <CurrencyPicker
        visible={picker !== null}
        title={t('conversor.selectCurrency')}
        selected={picker === 'to' ? toUnit.id : fromUnit.id}
        onSelect={(id) => {
          if (picker) onSelectUnit(picker, id);
          setPicker(null);
        }}
        onClose={() => setPicker(null)}
      />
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
  firstSection: { marginTop: 0 },
  currencyField: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.5),
    backgroundColor: withAlpha(colors.violetShadow, 0.14),
    borderRadius: radius.sm,
    minHeight: 64,
  },
  currencyBody: { flex: 1, minWidth: 0 },
  currencyCode: {
    ...toolType.listTitle,
    fontSize: 18,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
  },
  currencyName: { ...toolType.body, fontSize: 14, lineHeight: 19, color: colors.violet, marginTop: 2 },
  currencyChevron: { color: colors.cyan, fontSize: 18 },
  quickCurrencies: { flexDirection: 'row', gap: 8, marginTop: 8 },
  quickCurrency: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.45),
    backgroundColor: withAlpha(colors.violetShadow, 0.14),
    borderRadius: radius.sm,
  },
  quickCurrencyActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  quickFlag: { fontSize: 16 },
  quickCode: { ...toolType.label, fontSize: 14, color: colors.cyan },
  quickCodeActive: { color: colors.onGold },
  fetchButton: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    marginTop: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.7),
    backgroundColor: withAlpha(colors.cyanShadow, 0.16),
    borderRadius: radius.sm,
  },
  fetchLabel: {
    ...toolType.action,
    color: colors.cyanSoft,
    textShadowColor: glow(colors.cyanDeep, 0.9),
    textShadowRadius: 9,
  },
  quoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: spacing.sm,
  },
  quoteText: { ...toolType.body, fontSize: 14, lineHeight: 19, color: colors.violet, flexShrink: 1 },
  staleBadge: {
    ...toolType.label,
    fontSize: 13,
    color: colors.pink,
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.5),
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  rateError: { ...toolType.body, fontSize: 15, lineHeight: 21, color: colors.danger, marginTop: spacing.sm },
  rateHint: {
    ...toolType.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.violet,
    marginTop: spacing.sm,
  },
  swapButton: {
    alignSelf: 'center',
    minHeight: 44,
    justifyContent: 'center',
    marginTop: spacing.md,
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.7),
    backgroundColor: withAlpha(colors.cyanShadow, 0.16),
    borderRadius: radius.sm,
  },
  swapLabel: {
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

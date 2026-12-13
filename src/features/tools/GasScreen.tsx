import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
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
import { useToolDraft } from './draftStore';
import { currencySymbol, formatMoney, formatNumber, formatPercent } from './format';
import { parseAmount, parsePositive } from './parse';
import { toolType } from './typography';

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      main: string;
      value: string;
      label: string;
      rows: { label: string; value: string }[];
      note?: string;
      formula: string;
    };

export function GasScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { fuel, gasShare, distance, consumption, price, ethanol, toll, people, roundTrip } =
    useToolDraft((state) => state.gas);
  const setField = useToolDraft((state) => state.setGasField);
  const setFuel = useToolDraft((state) => state.setGasFuel);
  const setRoundTrip = useToolDraft((state) => state.setGasRoundTrip);
  const clear = useToolDraft((state) => state.clearGas);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const distanceValue = parsePositive(distance, decimalSeparator);
    const consumptionValue = parsePositive(consumption, decimalSeparator);
    const priceValue = parseAmount(price, decimalSeparator);
    const ethanolValue =
      ethanol.trim().length > 0 ? parseAmount(ethanol, decimalSeparator) : new Numeric(0);
    const shareValue =
      gasShare.trim().length > 0 ? parseAmount(gasShare, decimalSeparator) : new Numeric(100);
    const tollValue = toll.trim().length > 0 ? parseAmount(toll, decimalSeparator) : new Numeric(0);
    const peopleValue = parseAmount(people, decimalSeparator);
    const flexible = fuel === 'flex';

    if (!peopleValue || !peopleValue.isInteger() || peopleValue.isNegative() || peopleValue.isZero()) {
      return { kind: 'hint', message: t('division.peopleInvalid') };
    }
    if (!distanceValue || !consumptionValue || !tollValue || tollValue.isNegative()) {
      return { kind: 'hint', message: t('gas.invalid') };
    }
    if (flexible && (!shareValue || shareValue.isNegative() || shareValue.gt(100))) {
      return { kind: 'hint', message: t('gas.invalidShare') };
    }
    if ((fuel === 'gas' || fuel === 'flex') && ethanolValue && ethanolValue.isNegative()) {
      return { kind: 'hint', message: t('gas.invalid') };
    }

    let effectivePrice = new Numeric(0);
    if (flexible && shareValue) {
      const share = shareValue.div(100);
      if (share.gt(0) && (!priceValue || priceValue.isNegative())) {
        return { kind: 'hint', message: t('gas.invalid') };
      }
      if (share.lt(1) && (!ethanolValue || ethanolValue.isNegative())) {
        return { kind: 'hint', message: t('gas.invalid') };
      }
      effectivePrice = (priceValue ?? new Numeric(0))
        .times(share)
        .plus((ethanolValue ?? new Numeric(0)).times(new Numeric(1).minus(share)));
    } else {
      if (!priceValue || priceValue.isNegative()) {
        return { kind: 'hint', message: t('gas.invalid') };
      }
      effectivePrice = priceValue;
    }

    const count = peopleValue.toNumber();
    const km = roundTrip ? distanceValue.times(2) : distanceValue;
    const liters = km.div(consumptionValue);
    const total = liters.times(effectivePrice).plus(tollValue);
    const perKm = total.div(km);
    const perPerson = total.div(count);

    const rows: { label: string; value: string }[] = [
      { label: t('gas.liters'), value: `${formatNumber(liters, locale)} L` },
      { label: t('gas.costPerKm'), value: formatMoney(perKm, locale) },
      { label: t('gas.perPerson'), value: formatMoney(perPerson, locale) },
      { label: t('gas.distanceUsed'), value: `${formatNumber(km, locale)} km` },
    ];
    if (flexible) {
      rows.push({ label: t('gas.blendedPrice'), value: formatMoney(effectivePrice, locale) });
    }
    if (tollValue.gt(0)) {
      rows.push({ label: t('field.toll'), value: formatMoney(tollValue, locale) });
    }

    let note: string | undefined;
    if (
      fuel === 'flex' &&
      priceValue &&
      ethanolValue &&
      priceValue.gt(0) &&
      ethanolValue.gt(0)
    ) {
      const ratio = ethanolValue.div(priceValue).times(100);
      const worth = ratio.lte(70);
      rows.push({ label: t('gas.ethanolRatio'), value: formatPercent(ratio, locale) });
      note = worth ? t('gas.ethanolWorth') : t('gas.ethanolNotWorth');
    }

    const fuelLabel = t(
      fuel === 'gas'
        ? 'gas.gasoline'
        : fuel === 'ethanol'
          ? 'gas.ethanol'
          : fuel === 'diesel'
            ? 'gas.diesel'
            : 'gas.flex',
    );
    const main = formatMoney(total, locale);
    const label = `${fuelLabel} · ${formatNumber(distanceValue, locale)} km${
      roundTrip ? ' ×2' : ''
    } · ${formatNumber(consumptionValue, locale)} km/L · ${formatMoney(
      effectivePrice,
      locale,
    )}/L`;

    return {
      kind: 'result',
      main,
      value: main,
      label,
      rows,
      note,
      formula: flexible ? t('formula.gasFlex') : t('formula.gas'),
    };
  }, [
    fuel,
    gasShare,
    distance,
    consumption,
    price,
    ethanol,
    toll,
    people,
    roundTrip,
    decimalSeparator,
    locale,
    t,
  ]);

  const ready = evaluation.kind === 'result';
  const shareText = ready
    ? [
        `${evaluation.label} = ${evaluation.main}`,
        ...evaluation.rows.map((row) => `${row.label}: ${row.value}`),
      ].join('\n')
    : '';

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
    await addToHistory({ toolId: 'combustivel', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader title={t('tool.combustivel')} action={{ label: t('common.clear'), onPress: clear }} />
      <ToolScroll>
        <Text style={[styles.sectionTitle, styles.firstSection]}>{t('gas.fuelType')}</Text>
        <Chips
          neon
          wrap
          options={[
            { value: 'gas', label: t('gas.gasoline') },
            { value: 'ethanol', label: t('gas.ethanol') },
            { value: 'diesel', label: t('gas.diesel') },
            { value: 'flex', label: t('gas.flex') },
          ]}
          selected={fuel}
          onSelect={(value) => setFuel(value as typeof fuel)}
        />

        <Field
          label={t('field.distance')}
          value={distance}
          onChangeText={(text) => setField('distance', text)}
        />
        <Field
          label={t('field.fuelConsumption')}
          value={consumption}
          onChangeText={(text) => setField('consumption', text)}
        />

        <View style={styles.roundTrip}>
          <Chips
            neon
            options={[
              { value: 'one', label: t('gas.oneWay') },
              { value: 'round', label: t('gas.roundTrip') },
            ]}
            selected={roundTrip ? 'round' : 'one'}
            onSelect={(value) => setRoundTrip(value === 'round')}
          />
        </View>

        {fuel === 'flex' ? (
          <>
            <Field
              label={t('gas.gasolinePrice')}
              value={price}
              onChangeText={(text) => setField('price', text)}
              unit={currencySymbol(locale)}
            />
            <Field
              label={t('gas.ethanolPrice')}
              value={ethanol}
              onChangeText={(text) => setField('ethanol', text)}
              unit={currencySymbol(locale)}
            />
            <Field
              label={t('gas.gasShare')}
              value={gasShare}
              onChangeText={(text) => setField('gasShare', text)}
              unit="%"
            />
            <Text style={styles.blendHint}>{t('gas.blendHint')}</Text>
          </>
        ) : (
          <>
            <Field
              label={
                fuel === 'gas'
                  ? t('gas.gasolinePrice')
                  : fuel === 'ethanol'
                    ? t('gas.ethanolPrice')
                    : t('gas.dieselPrice')
              }
              value={price}
              onChangeText={(text) => setField('price', text)}
              unit={currencySymbol(locale)}
            />
          </>
        )}
        <Field
          label={t('field.toll')}
          value={toll}
          onChangeText={(text) => setField('toll', text)}
          unit={currencySymbol(locale)}
        />
        <Field
          label={t('field.people')}
          value={people}
          onChangeText={(text) => setField('people', text)}
          onDecrement={() => adjustPeople(-1)}
          onIncrement={() => adjustPeople(1)}
          decrementLabel={t('division.decrementPeople')}
          incrementLabel={t('division.incrementPeople')}
        />

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={t('gas.total')}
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
  sectionTitle: {
    ...toolType.section,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  firstSection: { marginTop: 0 },
  roundTrip: { marginTop: spacing.md, marginBottom: spacing.sm },
  blendHint: {
    ...toolType.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.violet,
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

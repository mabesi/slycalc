import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';

import { formatDecimal, Numeric } from '@/core/math';
import { useHistoryStore } from '@/features/home/historyStore';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, withAlpha, spacing } from '@/theme/tokens';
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
import { currencySymbol, formatMoney, formatPercent } from './format';
import { parseAmount, parsePositive } from './parse';
import type { ProductDraft, UnitValue } from './types';

type Family = 'mass' | 'volume' | 'count' | 'length' | 'area';

interface UnitDef {
  value: UnitValue;
  label: string;
  family: Family;
  factor: number;
}

const UNITS: UnitDef[] = [
  { value: 'g', label: 'g', family: 'mass', factor: 1 },
  { value: 'kg', label: 'kg', family: 'mass', factor: 1000 },
  { value: 'ml', label: 'ml', family: 'volume', factor: 1 },
  { value: 'L', label: 'L', family: 'volume', factor: 1000 },
  { value: 'un', label: 'un', family: 'count', factor: 1 },
  { value: 'doses', label: 'doses', family: 'count', factor: 1 },
  { value: 'm', label: 'm', family: 'length', factor: 1 },
  { value: 'm2', label: 'm²', family: 'area', factor: 1 },
];

const DISPLAY: Record<Family, { factor: number; label: string }> = {
  mass: { factor: 1000, label: 'kg' },
  volume: { factor: 1000, label: 'L' },
  count: { factor: 1, label: 'un' },
  length: { factor: 1, label: 'm' },
  area: { factor: 1, label: 'm²' },
};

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

const INITIAL_PRODUCTS: ProductDraft[] = [
  { price: '', quantity: '', unit: 'kg' },
  { price: '', quantity: '', unit: 'g' },
];

export function ComparadorScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const products = useToolDraft((state) => state.comparador);
  const setProducts = useToolDraft((state) => state.setComparador);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  const clear = () => {
    setProducts(INITIAL_PRODUCTS.map((product) => ({ ...product })));
    setFeedback(null);
  };

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const updateProduct = (index: number, patch: Partial<ProductDraft>) => {
    setProducts(
      products.map((product, position) => (position === index ? { ...product, ...patch } : product)),
    );
  };

  const adjustQuantity = (index: number, delta: number) => {
    const raw = products[index].quantity.trim();
    if (raw.length === 0) {
      if (delta > 0) updateProduct(index, { quantity: '1' });
      return;
    }

    const current = parseAmount(raw, decimalSeparator);
    if (!current) return;

    const next = current.plus(delta);
    const clamped = next.isNegative() ? new Numeric(0) : next;
    updateProduct(index, {
      quantity: formatDecimal(clamped, { decimalSeparator, decimals: 2, trim: true }),
    });
  };

  const productName = (index: number) =>
    t(index === 0 ? 'field.productA' : index === 1 ? 'field.productB' : 'field.productC');

  const evaluation = useMemo<Evaluation>(() => {
    const label = (index: number) =>
      t(index === 0 ? 'field.productA' : index === 1 ? 'field.productB' : 'field.productC');

    const parsed = products.map((product) => {
      const unit = UNITS.find((item) => item.value === product.unit) ?? UNITS[0];
      const rawQuantity = parseAmount(product.quantity, decimalSeparator);
      return {
        price: parsePositive(product.price, decimalSeparator),
        quantity: rawQuantity && rawQuantity.isPositive() ? rawQuantity : null,
        zero: rawQuantity !== null && rawQuantity.isZero(),
        unit,
      };
    });

    if (parsed.some((product) => !product.price || !product.quantity)) {
      return {
        kind: 'hint',
        message: parsed.some((product) => product.zero)
          ? t('result.quantityZero')
          : t('result.noQuantity'),
      };
    }

    const families = new Set(parsed.map((product) => product.unit.family));
    if (families.size > 1) {
      return { kind: 'hint', message: t('result.incompatible') };
    }

    const display = DISPLAY[parsed[0].unit.family];
    const costs = parsed.map((product, index) => {
      const baseQuantity = product.quantity!.times(product.unit.factor);
      const perDisplay = product.price!.div(baseQuantity).times(display.factor);
      return { index, label: label(index), cost: perDisplay };
    });

    let cheapest = costs[0];
    let priciest = costs[0];
    for (const item of costs) {
      if (item.cost.lt(cheapest.cost)) cheapest = item;
      if (item.cost.gt(priciest.cost)) priciest = item;
    }

    const difference = priciest.cost.minus(cheapest.cost);
    const tie = difference.lte(new Numeric('0.000001'));

    const rows = costs.map((item) => ({
      label: item.label,
      value: `${formatMoney(item.cost, locale)}/${display.label}`,
    }));

    if (!tie) {
      rows.push({
        label: t('result.economy'),
        value: formatPercent(difference.div(priciest.cost).times(100), locale),
      });
      rows.push({
        label: t('result.difference'),
        value: `${formatMoney(difference, locale)}/${display.label}`,
      });
    }

    const main = `${formatMoney(cheapest.cost, locale)}/${display.label}`;
    const summary = products
      .map(
        (product, index) =>
          `${String.fromCharCode(65 + index)} ${product.price}/${product.quantity} ${UNITS.find((item) => item.value === product.unit)?.label}`,
      )
      .join(' · ');

    return {
      kind: 'result',
      caption: tie ? t('result.unitPrice') : t('result.best'),
      main,
      value: main,
      label: summary,
      rows,
      note: tie ? t('result.tie') : undefined,
      formula: t('formula.comparador'),
    };
  }, [products, decimalSeparator, locale, t]);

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
    await addToHistory({ toolId: 'comparador', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader title={t('tool.comparador')} action={{ label: t('common.clear'), onPress: clear }} />
      <ToolScroll>
        {products.map((product, index) => (
          <View key={index} style={styles.product}>
            <View style={styles.productHeader}>
              <Text style={styles.productName}>{productName(index)}</Text>
              <Text style={styles.unitBadge}>
                {UNITS.find((item) => item.value === product.unit)?.label}
              </Text>
            </View>

            <Field
              label={t(index === 0 ? 'field.priceA' : index === 1 ? 'field.priceB' : 'field.priceC')}
              value={product.price}
              onChangeText={(text) => updateProduct(index, { price: text })}
              unit={currencySymbol(locale)}
            />
            <Field
              label={
                t(
                  index === 0
                    ? 'field.quantityA'
                    : index === 1
                      ? 'field.quantityB'
                      : 'field.quantityC',
                )
              }
              value={product.quantity}
              onChangeText={(text) => updateProduct(index, { quantity: text })}
              unit={UNITS.find((item) => item.value === product.unit)?.label}
              onDecrement={() => adjustQuantity(index, -1)}
              onIncrement={() => adjustQuantity(index, 1)}
              decrementLabel={t('comparador.decrement')}
              incrementLabel={t('comparador.increment')}
            />

            <View style={styles.units}>
              <Chips
                neon
                wrap
                options={UNITS.map((unit) => ({ value: unit.value, label: unit.label }))}
                selected={product.unit}
                onSelect={(value) => updateProduct(index, { unit: value as UnitValue })}
              />
            </View>
          </View>
        ))}

        {products.length < 3 ? (
          <Pressable
            onPress={() => setProducts([...products, { price: '', quantity: '', unit: 'un' }])}
            accessibilityRole="button"
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.addLabel}>+ {t('comparador.addThird')}</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => setProducts(products.slice(0, 2))}
            accessibilityRole="button"
            style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.addLabel}>{t('comparador.removeThird')}</Text>
          </Pressable>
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
  product: {
    paddingBottom: spacing.md,
    marginBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.steel, 0.12),
  },
  productHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  productName: { ...toolType.listTitle, color: colors.text },
  unitBadge: {
    ...toolType.label,
    fontSize: 14,
    lineHeight: 20,
    color: colors.cyanSoft,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.65),
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  units: { marginTop: spacing.sm },
  addButton: { paddingVertical: spacing.md },
  addLabel: { ...toolType.action, color: colors.accent },
  feedback: {
    ...toolType.body,
    color: colors.accent,
    textAlign: 'center',
    marginTop: -spacing.sm,
    marginBottom: spacing.sm,
  },
}));

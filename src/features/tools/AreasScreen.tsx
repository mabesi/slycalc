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
import { formatNumber } from './format';
import { parseAmount, parsePositive } from './parse';
import { toolType } from './typography';
import type { AreasMode } from './types';

const PI = new Numeric('3.14159265358979323846');
const PAINT_COVERAGE = new Numeric(10);
const PAINT_COATS = new Numeric(2);
const BOX_COVERAGE = new Numeric('2.2');

type Evaluation =
  | { kind: 'hint'; message: string }
  | {
      kind: 'result';
      main: string;
      value: string;
      label: string;
      rows: { label: string; value: string }[];
      formula: string;
    };

export function AreasScreen() {
  const { t, locale, decimalSeparator } = useTranslation();
  const addToHistory = useHistoryStore((state) => state.add);

  const { mode, width, height, diameter, base, allowance, openings } = useToolDraft(
    (state) => state.areas,
  );
  const setMode = useToolDraft((state) => state.setAreasMode);
  const setField = useToolDraft((state) => state.setAreasField);
  const addOpening = useToolDraft((state) => state.addAreasOpening);
  const removeOpening = useToolDraft((state) => state.removeAreasOpening);
  const setOpening = useToolDraft((state) => state.setAreasOpening);
  const clear = useToolDraft((state) => state.clearAreas);
  const [feedback, setFeedback] = useState<'copied' | 'saved' | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const evaluation = useMemo<Evaluation>(() => {
    const allowanceValue =
      allowance.trim().length > 0 ? parseAmount(allowance, decimalSeparator) : new Numeric(10);
    if (!allowanceValue || allowanceValue.isNegative()) {
      return { kind: 'hint', message: t('areas.invalid') };
    }

    let area = new Numeric(0);
    let perimeter: Decimal | null = null;
    let openingsTotal = new Numeric(0);
    let formula = t('formula.areasRectangle');
    let label = '';

    if (mode === 'rectangle') {
      const widthValue = parsePositive(width, decimalSeparator);
      const heightValue = parsePositive(height, decimalSeparator);
      if (!widthValue || !heightValue) {
        return { kind: 'hint', message: t('areas.invalid') };
      }

      for (const opening of openings) {
        const openingWidth = parsePositive(opening.width, decimalSeparator);
        const openingHeight = parsePositive(opening.height, decimalSeparator);
        if (!openingWidth || !openingHeight) {
          return { kind: 'hint', message: t('areas.invalidOpening') };
        }
        openingsTotal = openingsTotal.plus(openingWidth.times(openingHeight));
      }

      const gross = widthValue.times(heightValue);
      area = gross.minus(openingsTotal);
      if (area.isNegative()) {
        return { kind: 'hint', message: t('areas.openingExceeds') };
      }
      perimeter = widthValue.plus(heightValue).times(2);
      label = `${t('areas.rectangle')} ${formatNumber(widthValue, locale, 2)} × ${formatNumber(
        heightValue,
        locale,
        2,
      )}`;
      formula = t('formula.areasRectangle');
    } else if (mode === 'circle') {
      const diameterValue = parsePositive(diameter, decimalSeparator);
      if (!diameterValue) return { kind: 'hint', message: t('areas.invalid') };
      const radius = diameterValue.div(2);
      area = PI.times(radius).times(radius);
      perimeter = PI.times(diameterValue);
      label = `${t('areas.circle')} ⌀ ${formatNumber(diameterValue, locale, 2)}`;
      formula = t('formula.areasCircle');
    } else {
      const baseValue = parsePositive(base, decimalSeparator);
      const heightValue = parsePositive(height, decimalSeparator);
      if (!baseValue || !heightValue) {
        return { kind: 'hint', message: t('areas.invalid') };
      }
      area = baseValue.times(heightValue).div(2);
      label = `${t('areas.triangle')} ${formatNumber(baseValue, locale, 2)} × ${formatNumber(
        heightValue,
        locale,
        2,
      )}`;
      formula = t('formula.areasTriangle');
    }

    const factor = new Numeric(1).plus(allowanceValue.div(100));
    const paint = area.times(PAINT_COATS).div(PAINT_COVERAGE).times(factor);
    const paintCans = Math.ceil(paint.toNumber());
    const flooring = area.times(factor);
    const boxes = Math.ceil(flooring.div(BOX_COVERAGE).toNumber());

    const rows: { label: string; value: string }[] = [];
    if (perimeter) {
      rows.push({
        label: t('areas.perimeter'),
        value: `${formatNumber(perimeter, locale, 2)} m`,
      });
    }
    if (openingsTotal.gt(0)) {
      rows.push({
        label: t('areas.openingsTotal'),
        value: `${formatNumber(openingsTotal, locale, 2)} m²`,
      });
    }
    rows.push({
      label: t('areas.paint'),
      value: `${formatNumber(paint, locale, 2)} L`,
    });
    rows.push({ label: t('areas.paintCans'), value: String(paintCans) });
    rows.push({
      label: t('areas.flooring'),
      value: `${formatNumber(flooring, locale, 2)} m²`,
    });
    rows.push({ label: t('areas.flooringBoxes'), value: String(boxes) });

    return {
      kind: 'result',
      main: `${formatNumber(area, locale, 4)} m²`,
      value: `${formatNumber(area, locale, 4)} m²`,
      label,
      rows,
      formula,
    };
  }, [mode, width, height, diameter, base, allowance, openings, locale, decimalSeparator, t]);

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
    await addToHistory({ toolId: 'areas', value: evaluation.value, label: evaluation.label });
    setFeedback('saved');
  };

  return (
    <ToolScreen>
      <ToolHeader
        title={t('tool.areas')}
        action={{ label: t('common.clear'), onPress: clear }}
      />
      <ToolScroll>
        <Chips
          neon
          options={[
            { value: 'rectangle', label: t('areas.rectangle') },
            { value: 'circle', label: t('areas.circle') },
            { value: 'triangle', label: t('areas.triangle') },
          ]}
          selected={mode}
          onSelect={(value) => setMode(value as AreasMode)}
        />

        {mode === 'rectangle' ? (
          <>
            <Field
              label={t('field.width')}
              value={width}
              onChangeText={(text) => setField('width', text)}
              unit="m"
            />
            <Field
              label={t('field.height')}
              value={height}
              onChangeText={(text) => setField('height', text)}
              unit="m"
            />

            <Text style={styles.sectionTitle}>{t('areas.openings')}</Text>
            {openings.map((opening, index) => (
              <View key={index} style={styles.openingRow}>
                <TextInput
                  value={opening.width}
                  onChangeText={(text) => setOpening(index, 'width', text)}
                  accessibilityLabel={t('areas.openingWidth')}
                  keyboardType="decimal-pad"
                  placeholder={t('areas.openingWidth')}
                  placeholderTextColor={colors.textMuted}
                  style={styles.openingInput}
                  selectionColor={colors.accent}
                />
                <Text style={styles.openingTimes}>×</Text>
                <TextInput
                  value={opening.height}
                  onChangeText={(text) => setOpening(index, 'height', text)}
                  accessibilityLabel={t('areas.openingHeight')}
                  keyboardType="decimal-pad"
                  placeholder={t('areas.openingHeight')}
                  placeholderTextColor={colors.textMuted}
                  style={styles.openingInput}
                  selectionColor={colors.accent}
                />
                <Pressable
                  onPress={() => removeOpening(index)}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.remove')}
                  style={({ pressed }) => [styles.removeButton, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.removeGlyph}>×</Text>
                </Pressable>
              </View>
            ))}
            <Pressable
              onPress={addOpening}
              accessibilityRole="button"
              accessibilityLabel={t('areas.addOpening')}
              style={({ pressed }) => [styles.addButton, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.addLabel}>+ {t('areas.addOpening')}</Text>
            </Pressable>
          </>
        ) : mode === 'circle' ? (
          <Field
            label={t('field.diameter')}
            value={diameter}
            onChangeText={(text) => setField('diameter', text)}
            unit="m"
          />
        ) : (
          <>
            <Field
              label={t('field.triangleBase')}
              value={base}
              onChangeText={(text) => setField('base', text)}
              unit="m"
            />
            <Field
              label={t('field.height')}
              value={height}
              onChangeText={(text) => setField('height', text)}
              unit="m"
            />
          </>
        )}

        <Field
          label={t('field.allowance')}
          value={allowance}
          onChangeText={(text) => setField('allowance', text)}
          unit="%"
        />

        {evaluation.kind === 'hint' ? <EmptyHint neon>{evaluation.message}</EmptyHint> : null}

        {ready ? (
          <>
            <ResultBlock
              neon
              caption={t('areas.area')}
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
  sectionTitle: {
    ...toolType.section,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  openingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.25),
  },
  openingInput: {
    flex: 1,
    fontFamily: fonts.monoMedium,
    fontSize: 18,
    color: colors.gold,
    textAlign: 'center',
    paddingVertical: 8,
  },
  openingTimes: { color: colors.cyan, fontSize: 16 },
  removeButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.6),
    backgroundColor: withAlpha(colors.violetShadow, 0.18),
  },
  removeGlyph: { fontFamily: fonts.monoMedium, fontSize: 18, lineHeight: 22, color: colors.pink },
  addButton: { alignSelf: 'flex-start', paddingVertical: spacing.sm },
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

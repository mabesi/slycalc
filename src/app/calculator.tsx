import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/themeStore';
import { Numeric } from '@/core/math';
import { Icon } from '@/features/home/icons';
import { useCalculator } from '@/features/home/useCalculator';
import { useHistoryStore } from '@/features/home/historyStore';
import { formatValue } from '@/features/home/formatValue';
import { explainExpression } from '@/features/calculator/steps';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

const ROWS: string[][] = [
  ['C', '⌫', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
];

const LAST_ROW = ['0', 'sep'];

export default function CalculatorScreen() {
  useTheme();
  const router = useRouter();
  const { t, decimalSeparator } = useTranslation();
  const params = useLocalSearchParams<{ expression?: string }>();
  const { width } = useWindowDimensions();
  const calc = useCalculator(decimalSeparator);

  const [memory, setMemory] = useState<string | null>(null);
  const recent = useHistoryStore((state) => state.items).slice(0, 2);
  const [stepsOpen, setStepsOpen] = useState(false);

  useEffect(() => {
    if (params.expression) {
      calc.setExpression(params.expression);
    }
  }, [params.expression, calc.setExpression]);

  const current = calc.value ?? '0';
  const steps = useMemo(() => {
    if (!calc.expression) return [];
    try {
      return explainExpression(calc.expression, decimalSeparator);
    } catch {
      return [];
    }
  }, [calc.expression, decimalSeparator]);

  const memoryAction = (action: 'MC' | 'MR' | 'M+' | 'M−') => {
    if (action === 'MC') return setMemory(null);
    if (action === 'MR') {
      if (!memory) return;
      calc.setExpression((prev) =>
        prev === '' || /[+\-*/^(]$/.test(prev) ? prev + memory : memory,
      );
      return;
    }
    if (action === 'M+') {
      setMemory((prev) => new Numeric(prev ?? '0').plus(current).toString());
      return;
    }
    setMemory((prev) => new Numeric(prev ?? '0').minus(current).toString());
  };

  const wrap = (kind: 'sqrt' | 'inverse' | 'negate' | 'power') => {
    calc.setExpression((prev) => {
      if (kind === 'sqrt') return prev ? `√(${prev})` : '√';
      if (kind === 'inverse') return prev ? `1/(${prev})` : '';
      if (kind === 'negate') {
        if (!prev) return '-';
        return prev.startsWith('-(') && prev.endsWith(')') ? prev.slice(2, -1) : `-(${prev})`;
      }
      return prev && /[0-9)]$/.test(prev) ? `${prev}^` : prev;
    });
  };

  const s = width / 390;
  const keyGap = 8 * s;
  const keyHeight = 66 * s;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
        >
          <Icon name="back" size={18} color={colors.text} strokeWidth={1.8} />
        </Pressable>
        <Text style={styles.title}>{t('calculator.title')}</Text>
        <View style={styles.spacer} />
        <Pressable
          onPress={() => router.push('/history')}
          accessibilityRole="button"
          accessibilityLabel={t('history.title')}
          style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}
        >
          <Icon name="history" size={18} color={colors.cyan} strokeWidth={1.7} />
        </Pressable>
      </View>

      <View style={[styles.display, calc.error && { borderColor: withAlpha(colors.danger, 0.55) }]}>
        {memory ? <Text style={styles.memoryBadge}>M</Text> : null}
        <Text numberOfLines={1} adjustsFontSizeToFit style={styles.expression}>
          {calc.displayExpression || ' '}
        </Text>
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.4} style={styles.value}>
          {calc.display}
        </Text>
        <Pressable
          onPress={() => setStepsOpen(true)}
          disabled={steps.length === 0}
          accessibilityRole="button"
          hitSlop={10}
          style={styles.stepsLink}
        >
          <Text style={[styles.stepsText, steps.length === 0 && { opacity: 0.35 }]}>
            Ver etapas ›
          </Text>
        </Pressable>
      </View>

      <View style={styles.memoryRow}>
        {(['MC', 'MR', 'M+', 'M−'] as const).map((action) => (
          <Pressable
            key={action}
            onPress={() => memoryAction(action)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.memoryKey, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.memoryText}>{action}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.sciRow}>
        {[
          { label: '√', action: 'sqrt' as const },
          { label: 'xʸ', action: 'power' as const },
          { label: '1/x', action: 'inverse' as const },
          { label: '±', action: 'negate' as const },
        ].map((item) => (
          <Pressable
            key={item.label}
            onPress={() => wrap(item.action)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.sciKey, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.sciText}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {recent.length > 0 && (
        <View style={styles.session}>
          <Text style={styles.sessionLabel}>{t('calculator.session')}</Text>
          {recent.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => calc.setExpression(item.label)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.sessionRow, pressed && { opacity: 0.6 }]}
            >
              <Text numberOfLines={1} style={styles.sessionExpr}>
                {item.label}
              </Text>
              <Text style={styles.sessionValue}>{formatValue(item.value, decimalSeparator)}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={styles.pad}>
        {ROWS.map((row, index) => (
          <View key={row.join('')} style={{ flexDirection: 'row', gap: keyGap, marginTop: index === 0 ? 0 : keyGap }}>
            {row.map((key) => (
              <PadKey
                key={key}
                label={key === 'sep' ? decimalSeparator : key}
                onPress={() => calc.press(key)}
                height={keyHeight}
                s={s}
              />
            ))}
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: keyGap, marginTop: keyGap }}>
          {LAST_ROW.map((key) => (
            <PadKey
              key={key}
              label={key === 'sep' ? decimalSeparator : key}
              onPress={() => calc.press(key)}
              height={keyHeight}
              s={s}
            />
          ))}
          <Pressable
            onPress={() => calc.press('=')}
            accessibilityRole="button"
            accessibilityLabel="="
            style={({ pressed }) => [
              styles.key,
              styles.equals,
              { height: keyHeight, flex: 2, opacity: pressed ? 0.75 : 1 },
            ]}
          >
            <Text style={[styles.keyText, styles.equalsText, { fontSize: 24 * s }]}>=</Text>
          </Pressable>
        </View>
      </View>

      <Modal visible={stepsOpen} transparent animationType="slide" onRequestClose={() => setStepsOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setStepsOpen(false)} />
        <View style={styles.sheet}>
          <Text style={styles.sheetTitle}>Como foi calculado</Text>
          <ScrollView contentContainerStyle={{ paddingBottom: spacing.lg }}>
            {steps.map((step, index) => (
              <View key={`${step}-${index}`} style={styles.stepRow}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
              </View>
            ))}
            <View style={styles.formulaBox}>
              <Text style={styles.formulaLabel}>Expressão</Text>
              <Text style={styles.formulaText}>{calc.displayExpression}</Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

interface PadKeyProps {
  label: string;
  onPress: () => void;
  height: number;
  s: number;
}

function PadKey({ label, onPress, height, s }: PadKeyProps) {
  const isOperator = ['÷', '×', '−', '+'].includes(label);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.key,
        { height, flex: 1, opacity: pressed ? 0.75 : 1 },
        isOperator && styles.operatorKey,
      ]}
    >
      <Text
        style={[
          styles.keyText,
          { fontSize: 24 * s },
          isOperator && { color: colors.accent, fontFamily: fonts.audiowide },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.md },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  spacer: { flex: 1 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
  },
  title: { ...type.screenTitle, color: colors.text },
  display: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: withAlpha(colors.panel, 0.9),
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.7),
    borderRadius: radius.sm,
    minHeight: 150,
    justifyContent: 'center',
  },
  expression: { ...type.displayExpression, color: colors.violet, textAlign: 'right' },
  memoryBadge: {
    ...type.caption,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.85),
    textShadowRadius: 8,
    position: 'absolute',
    top: 8,
    left: 10,
  },
  session: { marginTop: spacing.md },
  sessionLabel: { ...type.sectionLabel, fontSize: 13, color: colors.cyan, marginBottom: 4 },
  sessionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44, paddingVertical: 10 },
  sessionExpr: { ...type.controlLabel, color: colors.violet, flex: 1, marginRight: 10 },
  sessionValue: { ...type.value, color: colors.gold },
  value: {
    fontFamily: fonts.mono,
    fontSize: 42,
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.85),
    textShadowRadius: 14,
    textAlign: 'right',
    letterSpacing: -1,
    marginTop: 4,
  },
  stepsLink: { position: 'absolute', right: 12, bottom: 4, paddingHorizontal: 6, paddingVertical: 4 },
  stepsText: {
    ...type.actionLink,
    color: colors.cyanSoft,
    textShadowColor: glow(colors.cyanDeep, 0.9),
    textShadowRadius: 9,
  },
  memoryRow: { flexDirection: 'row', gap: 6, marginTop: spacing.md },
  memoryKey: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.violetShadow, 0.18),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
  },
  memoryText: { ...type.controlLabel, color: colors.violetSoft },
  sciRow: { flexDirection: 'row', gap: 6, marginTop: 8 },
  sciKey: {
    flex: 1,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.cyanShadow, 0.14),
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.55),
    borderRadius: radius.sm,
  },
  sciText: { fontFamily: fonts.ui, fontSize: 18, color: colors.cyanSoft },
  pad: { marginTop: 'auto', paddingBottom: 20 },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.violetDeepest, 0.55),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.3),
    borderRadius: 9,
  },
  operatorKey: { backgroundColor: withAlpha(colors.surfaceElevated, 0.72) },
  keyText: { color: colors.text },
  equals: { backgroundColor: withAlpha(colors.accent, 0.22), borderColor: colors.goldSoft },
  equalsText: { fontFamily: fonts.audiowide, color: colors.accentBright },
  backdrop: { flex: 1, backgroundColor: withAlpha(colors.bg, 0.62) },
  sheet: {
    maxHeight: '60%',
    backgroundColor: colors.onAccent,
    borderTopWidth: 1,
    borderTopColor: withAlpha(colors.cyanDeep, 0.55),
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  sheetTitle: {
    ...type.listTitle,
    fontSize: 18,
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.85),
    textShadowRadius: 9,
    marginBottom: spacing.md,
  },
  stepRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm },
  stepNumber: { ...type.caption, fontSize: 14, color: colors.pink, width: 22 },
  stepText: { ...type.formula, color: colors.violetSoft, flex: 1 },
  formulaBox: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.pinkDeep,
    backgroundColor: withAlpha(colors.violetShadow, 0.16),
  },
  formulaLabel: { ...type.sectionLabel, fontSize: 13, color: colors.pink },
  formulaText: { ...type.formula, color: colors.violetSoft, marginTop: 4 },
}));

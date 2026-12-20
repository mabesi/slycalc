import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon } from '@/features/home/icons';
import { toolDef } from '@/features/home/tools';
import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

import { toolType } from './typography';

export function ToolScreen({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {children}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

interface ToolHeaderProps {
  title: string;
  action?: { label: string; onPress: () => void };
}

export function ToolHeader({ title, action }: ToolHeaderProps) {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { t } = useTranslation();
  const tool = toolDef(typeof params.id === 'string' ? params.id : undefined);

  return (
    <View style={styles.header}>
      <Pressable
        onPress={() => router.back()}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
      >
        <Icon name="back" size={18} color={colors.text} strokeWidth={1.8} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      {tool ? (
        <Pressable
          onPress={() => router.push({ pathname: '/history', params: { tool: tool.id } })}
          accessibilityRole="button"
          accessibilityLabel={t('history.toolHistory')}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
        >
          <Icon name="history" size={18} color={colors.cyan} strokeWidth={1.8} />
        </Pressable>
      ) : null}
      {action ? (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          style={({ pressed }) => [styles.headerAction, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.headerActionLabel}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function ToolScroll({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

interface ChipsProps {
  options: { value: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
  wrap?: boolean;
  neon?: boolean;
  scroll?: boolean;
  compact?: boolean;
  columns?: number;
}

export function Chips({
  options,
  selected,
  onSelect,
  wrap,
  neon,
  scroll,
  compact,
  columns,
}: ChipsProps) {
  const grid = columns !== undefined && columns > 1;
  const content = options.map((option) => {
    const active = option.value === selected;
    return (
      <Pressable
        key={option.value}
        onPress={() => onSelect(option.value)}
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        style={({ pressed }) => [
          styles.chip,
          grid && styles.chipGrid,
          grid && { flexBasis: `${100 / (columns ?? 1) - 2}%` },
          compact && styles.chipCompact,
          neon && styles.chipNeon,
          active && styles.chipActive,
          active && neon && styles.chipActiveNeon,
          pressed && { opacity: 0.7 },
        ]}
      >
        <Text
          style={[
            styles.chipLabel,
            grid && styles.chipLabelGrid,
            compact && styles.chipLabelCompact,
            neon && styles.chipLabelNeon,
            active && styles.chipLabelActive,
          ]}
        >
          {option.label}
        </Text>
      </Pressable>
    );
  });

  if (scroll) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScrollView}
        contentContainerStyle={[styles.chips, styles.chipsScroll]}
      >
        {content}
      </ScrollView>
    );
  }

  return (
    <View style={[styles.chips, wrap && styles.chipsWrap]}>
      {content}
    </View>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  unit?: string;
  placeholder?: string;
  onDecrement?: () => void;
  onIncrement?: () => void;
  decrementLabel?: string;
  incrementLabel?: string;
  onRemove?: () => void;
  removeLabel?: string;
  keyboardType?: TextInputProps['keyboardType'];
  autoCapitalize?: TextInputProps['autoCapitalize'];
  maxLength?: number;
  inputStyle?: StyleProp<TextStyle>;
}

export function Field({
  label,
  value,
  onChangeText,
  unit,
  placeholder,
  onDecrement,
  onIncrement,
  decrementLabel,
  incrementLabel,
  onRemove,
  removeLabel,
  keyboardType,
  autoCapitalize,
  maxLength,
  inputStyle,
}: FieldProps) {
  const stepper = onDecrement && onIncrement;

  return (
    <View style={styles.field}>
      <Text numberOfLines={1} style={styles.fieldLabel}>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        accessibilityLabel={label}
        keyboardType={keyboardType ?? 'decimal-pad'}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
        placeholder={placeholder ?? '0'}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, (stepper || onRemove) && styles.inputCompact, inputStyle]}
        selectionColor={colors.accent}
      />
      {unit ? <Text style={styles.unit}>{unit}</Text> : null}
      {stepper ? (
        <View style={styles.stepper}>
          <Pressable
            onPress={onDecrement}
            accessibilityRole="button"
            accessibilityLabel={decrementLabel}
            style={({ pressed }) => [styles.stepButton, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.stepLabel}>−</Text>
          </Pressable>
          <Pressable
            onPress={onIncrement}
            accessibilityRole="button"
            accessibilityLabel={incrementLabel}
            style={({ pressed }) => [styles.stepButton, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.stepLabel}>+</Text>
          </Pressable>
        </View>
      ) : null}
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={removeLabel}
          style={({ pressed }) => [styles.removeButton, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.removeGlyph}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

interface ResultBlockProps {
  caption: string;
  main: string;
  rows: { label: string; value: string }[];
  note?: string;
  noteTone?: 'info' | 'danger';
  neon?: boolean;
}

export function ResultBlock({
  caption,
  main,
  rows,
  note,
  noteTone = 'info',
  neon,
}: ResultBlockProps) {
  return (
    <View style={[styles.result, neon && styles.resultNeon]}>
      <Text style={[styles.resultCaption, neon && styles.resultCaptionNeon]}>{caption}</Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.55}
        style={[styles.resultMain, neon && styles.resultMainNeon]}
      >
        {main}
      </Text>
      {rows.map((row) => (
        <View key={row.label} style={styles.resultRow}>
          <Text style={[styles.resultLabel, neon && styles.resultLabelNeon]}>{row.label}</Text>
          <Text style={[styles.resultValue, neon && styles.resultValueNeon]}>{row.value}</Text>
        </View>
      ))}
      {note ? (
        <Text style={[styles.resultNote, noteTone === 'danger' && styles.resultNoteDanger]}>
          {note}
        </Text>
      ) : null}
    </View>
  );
}

export function FormulaBlock({ children, neon }: { children: ReactNode; neon?: boolean }) {
  const { t } = useTranslation();

  return (
    <View style={[styles.formula, neon && styles.formulaNeon]}>
      <Text style={[styles.formulaLabel, neon && styles.formulaLabelNeon]}>
        {t('result.formula')}
      </Text>
      <Text style={[styles.formulaText, neon && styles.formulaTextNeon]}>{children}</Text>
    </View>
  );
}

export function EmptyHint({ children, neon }: { children: ReactNode; neon?: boolean }) {
  return (
    <View style={[styles.hint, neon && styles.hintNeon]}>
      <Text style={[styles.hintText, neon && styles.hintTextNeon]}>{children}</Text>
    </View>
  );
}

interface ActionBarProps {
  onCopy: () => void;
  onShare: () => void;
  onSave: () => void;
  disabled?: boolean;
  neon?: boolean;
}

export function ActionBar({ onCopy, onShare, onSave, disabled, neon }: ActionBarProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.actions}>
      <Action
        label={t('common.copy')}
        onPress={onCopy}
        disabled={disabled}
        grow={0.95}
        neon={neon}
        tone="purple"
      />
      <Action
        label={t('common.share')}
        onPress={onShare}
        disabled={disabled}
        grow={1.6}
        neon={neon}
        tone="cyan"
      />
      <Action
        label={t('common.save')}
        onPress={onSave}
        disabled={disabled}
        primary
        grow={1}
        neon={neon}
        tone="amber"
      />
    </View>
  );
}

function Action({
  label,
  onPress,
  disabled,
  primary,
  grow,
  neon,
  tone,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  grow: number;
  neon?: boolean;
  tone?: 'purple' | 'cyan' | 'amber';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.action,
        { flexGrow: grow },
        neon && tone === 'purple' && styles.actionNeonPurple,
        neon && tone === 'cyan' && styles.actionNeonCyan,
        primary && styles.actionPrimary,
        neon && tone === 'amber' && styles.actionNeonAmber,
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text
        style={[
          styles.actionLabel,
          neon && tone === 'purple' && styles.actionLabelNeonPurple,
          neon && tone === 'cyan' && styles.actionLabelNeonCyan,
          primary && styles.actionLabelPrimary,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.md },
  keyboard: { flex: 1 },
  scroll: { flex: 1 },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { ...type.screenTitle, color: colors.text, flex: 1 },
  headerAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 8 },
  headerActionLabel: { ...toolType.label, color: colors.accent },
  content: { paddingTop: spacing.sm, paddingBottom: spacing.xl },
  chips: { flexDirection: 'row', gap: 6, marginBottom: spacing.md },
  chipsWrap: { flexWrap: 'wrap' },
  chipGrid: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  chipLabelGrid: { textAlign: 'center' },
  chipsScrollView: { flexGrow: 0 },
  chipsScroll: {
    marginBottom: spacing.sm,
    paddingRight: spacing.md,
    alignItems: 'center',
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: withAlpha(colors.steel, 0.18),
    backgroundColor: colors.surface,
  },
  chipNeon: {
    borderColor: withAlpha(colors.violetDeep, 0.55),
    backgroundColor: withAlpha(colors.violetShadow, 0.18),
  },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipCompact: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 8 },
  chipActiveNeon: { borderColor: colors.goldSoft },
  chipLabel: { ...toolType.label, color: colors.textSecondary },
  chipLabelCompact: { fontSize: 14, letterSpacing: 0.1 },
  chipLabelNeon: { color: colors.violetSoft },
  chipLabelActive: { color: colors.onGold, fontFamily: fonts.uiSemiBold },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.steel, 0.14),
  },
  fieldLabel: { ...toolType.label, color: colors.textSecondary, flex: 1 },
  input: {
    ...toolType.input,
    color: colors.text,
    minWidth: 132,
    minHeight: 44,
    textAlign: 'right',
    paddingVertical: 8,
  },
  inputCompact: { minWidth: 86, flexShrink: 1 },
  stepper: { flexDirection: 'row', gap: 6 },
  stepButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.steel, 0.22),
    backgroundColor: colors.surface,
  },
  stepLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 20,
    lineHeight: 24,
    color: colors.accent,
  },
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
  removeGlyph: { fontFamily: fonts.monoMedium, fontSize: 20, lineHeight: 24, color: colors.pink },
  unit: { ...toolType.label, fontSize: 14, color: colors.textMuted, minWidth: 44, textAlign: 'right' },
  result: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: withAlpha(colors.accent, 0.35),
    backgroundColor: colors.surface,
  },
  resultCaption: { ...toolType.section, color: colors.textMuted },
  resultMain: {
    fontFamily: fonts.mono,
    fontSize: 34,
    letterSpacing: -0.8,
    color: colors.accentBright,
    marginTop: 4,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 10,
  },
  resultLabel: { ...toolType.label, color: colors.textSecondary, flexShrink: 1 },
  resultValue: {
    ...toolType.label,
    color: colors.text,
    fontFamily: fonts.monoMedium,
    flexShrink: 1,
    maxWidth: '62%',
    textAlign: 'right',
  },
  resultNote: { ...toolType.body, color: colors.textSecondary, marginTop: 8 },
  resultNoteDanger: { color: colors.danger },
  resultNeon: {
    borderColor: withAlpha(colors.cyanDeep, 0.7),
    backgroundColor: withAlpha(colors.panel, 0.92),
  },
  resultCaptionNeon: {
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.85),
    textShadowRadius: 8,
  },
  resultMainNeon: {
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.85),
    textShadowRadius: 14,
  },
  resultLabelNeon: { color: colors.violet },
  resultValueNeon: { color: colors.cyanSoft },
  formula: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 2,
    borderLeftColor: colors.accent,
    backgroundColor: withAlpha(colors.surface, 0.7),
  },
  formulaLabel: { ...toolType.formulaLabel, color: colors.accent },
  formulaText: { ...toolType.formula, color: colors.textSecondary, marginTop: 6 },
  formulaNeon: { borderLeftColor: colors.pinkDeep, backgroundColor: withAlpha(colors.violetShadow, 0.16) },
  formulaLabelNeon: {
    color: colors.pink,
    textShadowColor: glow(colors.pinkDeep, 0.8),
    textShadowRadius: 8,
  },
  formulaTextNeon: { color: colors.violetSoft },
  hint: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: withAlpha(colors.steel, 0.22),
  },
  hintNeon: { borderColor: withAlpha(colors.violetDeep, 0.55) },
  hintText: { ...toolType.body, color: colors.textMuted, textAlign: 'center' },
  hintTextNeon: { color: colors.violet },
  actions: { flexDirection: 'row', gap: 8, paddingVertical: spacing.md },
  action: {
    flexBasis: 0,
    height: 52,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.steel, 0.2),
    backgroundColor: colors.surface,
  },
  actionPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
  actionLabel: { ...toolType.action, color: colors.textSecondary },
  actionLabelPrimary: { color: colors.onGold },
  actionNeonPurple: {
    borderColor: withAlpha(colors.violetDeep, 0.75),
    backgroundColor: withAlpha(colors.violetShadow, 0.22),
  },
  actionNeonCyan: {
    borderColor: withAlpha(colors.cyanDeep, 0.75),
    backgroundColor: withAlpha(colors.cyanShadow, 0.18),
  },
  actionNeonAmber: {
    borderColor: colors.goldSoft,
    backgroundColor: colors.goldDeep,
  },
  actionLabelNeonPurple: {
    color: colors.violetSoft,
    textShadowColor: glow(colors.violetDeep, 0.9),
    textShadowRadius: 9,
  },
  actionLabelNeonCyan: {
    color: colors.cyanSoft,
    textShadowColor: glow(colors.cyanDeep, 0.9),
    textShadowRadius: 9,
  },
}));

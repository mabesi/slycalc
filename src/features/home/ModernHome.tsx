import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/themeStore';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, radius, spacing, withAlpha } from '@/theme/tokens';
import { type } from '@/theme/typography';

import { formatValue } from './formatValue';
import { useCalcBridge } from './bridge';
import { useHistoryStore } from './historyStore';
import { MAX_HOME_TOOLS, useHomePrefs, type HomeSection } from './homePrefs';
import { Icon, type IconName } from './icons';
import { PulseHeart } from './PulseHeart';
import { toolDef } from './tools';

const wordmark = require('../../../assets/images/wordmark.png');

const OPERATORS = ['÷', '×', '−', '+'];

const KEY_ROWS: string[][] = [
  ['7', '8', '9', '÷'],
  ['4', '5', '6', '×'],
  ['1', '2', '3', '−'],
  ['0', 'sep', '=', '+'],
];

type Tone = 'cyan' | 'green' | 'violet' | 'steel' | 'heart';

function toneColor(tone: Tone): string {
  if (tone === 'green') return colors.accent;
  if (tone === 'violet') return colors.violetDeep;
  if (tone === 'steel') return colors.steel;
  if (tone === 'heart') return colors.heart;
  return colors.cyan;
}

interface ChunkyProps {
  onPress: () => void;
  label: string;
  tone?: Tone;
  style?: object | object[];
  faceStyle?: object | object[];
  children: ReactNode;
}

/** Botão com relevo: aro externo, face afundada e base iluminada. */
function Chunky({ onPress, label, tone = 'cyan', style, faceStyle, children }: ChunkyProps) {
  const tint = toneColor(tone);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.shell,
        { borderColor: withAlpha(tint, 0.8) },
        style,
        pressed && styles.shellPressed,
      ]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.face,
            {
              borderColor: withAlpha(tint, 0.22),
              borderBottomColor: withAlpha(tint, pressed ? 0.4 : 0.9),
              backgroundColor:
                tone === 'violet' ? colors.surface : withAlpha(colors.surfaceElevated, 0.92),
            },
            faceStyle,
          ]}
        >
          {children}
        </View>
      )}
    </Pressable>
  );
}

function IconButton({
  icon,
  label,
  color,
  tone,
  onPress,
}: {
  icon: IconName;
  label: string;
  color: string;
  tone: Tone;
  onPress: () => void;
}) {
  return (
    <Chunky onPress={onPress} label={label} tone={tone} style={styles.iconShell} faceStyle={styles.iconFace}>
      {icon === 'heart' ? (
        <PulseHeart size={20} color={color} strokeWidth={1.6} />
      ) : (
        <Icon name={icon} size={20} color={color} strokeWidth={1.6} />
      )}
    </Chunky>
  );
}

function ToolTile({
  id,
  onPress,
  square,
}: {
  id: string;
  onPress: () => void;
  square?: boolean;
}) {
  const { t } = useTranslation();
  const tool = toolDef(id);
  if (!tool) return null;

  return (
    <Chunky
      onPress={onPress}
      label={t(tool.labelKey)}
      tone="violet"
      style={square ? styles.squareShell : styles.wideShell}
      faceStyle={square ? styles.squareFace : styles.wideFace}
    >
      <Icon name={tool.icon} size={square ? 22 : 20} color={colors.cyan} strokeWidth={1.6} />
      <Text numberOfLines={2} style={square ? styles.squareLabel : styles.wideLabel}>
        {t(tool.labelKey)}
      </Text>
    </Chunky>
  );
}

interface ModernHomeProps {
  expression: string;
  display: string;
  error: string | null;
  onKey: (key: string) => void;
  separator: ',' | '.';
  onLanguage: () => void;
  onAllTools: () => void;
  onHistory: () => void;
  onCalculator: () => void;
  onHelp: () => void;
  onSettings: () => void;
  onDonate: () => void;
  onSelectTool: (route: string) => void;
  onCustomize: () => void;
  topInset: number;
  bottomInset: number;
}

export function ModernHome({
  expression,
  display,
  error,
  onKey,
  separator,
  onLanguage,
  onAllTools,
  onHistory,
  onCalculator,
  onHelp,
  onSettings,
  onDonate,
  onSelectTool,
  onCustomize,
  topInset,
  bottomInset,
}: ModernHomeProps) {
  const { t, decimalSeparator } = useTranslation();
  const { mode } = useTheme();
  const items = useHistoryStore((state) => state.items);
  const setPending = useCalcBridge((state) => state.setPending);
  const recent = items.slice(0, 5);
  const order = useHomePrefs((state) => state.order).slice(0, MAX_HOME_TOOLS);
  const hiddenSections = useHomePrefs((state) => state.hiddenSections);
  const hide = (section: HomeSection) => hiddenSections.includes(section);
  const squareTools = order.slice(0, 3);
  const wideTools = order.slice(3, 8);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topInset + spacing.md, paddingBottom: bottomInset + spacing.lg },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Image
          source={wordmark}
          contentFit="contain"
          tintColor={mode === 'light' ? colors.text : undefined}
          style={styles.wordmark}
        />
        <View style={styles.headerActions}>
          <IconButton
            icon="globe"
            label={t('language.title')}
            color={colors.cyan}
            tone="cyan"
            onPress={onLanguage}
          />
          <IconButton
            icon="heart"
            label={t('donation.title')}
            color={colors.heart}
            tone="heart"
            onPress={onDonate}
          />
          <IconButton
            icon="help"
            label={t('help.title')}
            color={colors.cyan}
            tone="cyan"
            onPress={onHelp}
          />
          <IconButton
            icon="gear"
            label={t('settings.title')}
            color={colors.cyan}
            tone="cyan"
            onPress={onSettings}
          />
        </View>
      </View>

      {hide('quickCalc') ? null : (
        <Chunky
          onPress={onCalculator}
          label={t('home.quickCalc')}
          tone="cyan"
          style={styles.displayShell}
          faceStyle={[styles.displayFace, error ? styles.displayError : null]}
        >
          <View style={styles.displayTop}>
            <Text style={styles.displayLabel}>{t('home.quickCalc')}</Text>
            <Text style={styles.calcLink}>{t('home.openCalc')} ›</Text>
          </View>
          <Text numberOfLines={1} style={styles.displayExpression}>
            {expression ? expression : t('home.quickHint')}
          </Text>
          <Text numberOfLines={1} adjustsFontSizeToFit style={styles.displayValue}>
            {display}
          </Text>
        </Chunky>
      )}

      <View style={styles.controls}>
        {['C', '%', '⌫'].map((key) => (
          <Chunky
            key={key}
            onPress={() => onKey(key)}
            label={key === '⌫' ? 'Apagar' : key}
            tone="cyan"
            style={styles.controlShell}
            faceStyle={styles.controlFace}
          >
            {key === '⌫' ? (
              <Icon name="backspace" size={18} color={colors.text} strokeWidth={1.8} />
            ) : (
              <Text style={styles.controlLabel}>{key}</Text>
            )}
          </Chunky>
        ))}
      </View>

      <View style={styles.padArea}>
        {hide('primaryTools') || squareTools.length === 0 ? null : (
          <View style={styles.squareColumn}>
            {squareTools.map((id) => (
              <ToolTile
                key={id}
                id={id}
                square
                onPress={() => {
                  const tool = toolDef(id);
                  if (tool) onSelectTool(tool.route);
                }}
              />
            ))}
          </View>
        )}

        <View style={styles.pad}>
          {KEY_ROWS.map((row) => (
            <View key={row.join('')} style={styles.padRow}>
              {row.map((key) => {
                const isOperator = OPERATORS.includes(key);
                const isEquals = key === '=';
                const label = key === 'sep' ? separator : key;

                return (
                  <Chunky
                    key={key}
                    onPress={() => onKey(key)}
                    label={label}
                    tone={isOperator ? 'green' : 'cyan'}
                    style={styles.keyShell}
                    faceStyle={[styles.keyFace, isEquals ? styles.equalsFace : null]}
                  >
                    <Text
                      style={[
                        styles.keyLabel,
                        isOperator && styles.operatorLabel,
                        isEquals && styles.equalsLabel,
                      ]}
                    >
                      {label}
                    </Text>
                  </Chunky>
                );
              })}
            </View>
          ))}
        </View>
      </View>

      {hide('primaryTools') ? null : (
        <View style={styles.shortcutsHeader}>
          <Text style={styles.sectionLabel}>{t('home.shortcuts')}</Text>
        </View>
      )}

      {!hide('primaryTools') || !hide('allTools') ? (
        <View style={styles.grid}>
          {hide('primaryTools')
            ? null
            : wideTools.map((id) => (
                <ToolTile
                  key={id}
                  id={id}
                  onPress={() => {
                    const tool = toolDef(id);
                    if (tool) onSelectTool(tool.route);
                  }}
                />
              ))}
          {hide('allTools') ? null : (
            <View
              style={[
                styles.allToolsCell,
                (hide('primaryTools') || wideTools.length % 2 === 0) &&
                  styles.allToolsCellFull,
              ]}
            >
              <Chunky
                onPress={onAllTools}
                label={t('home.viewAll')}
                tone="cyan"
                style={styles.allToolsShell}
                faceStyle={styles.allToolsFace}
              >
                <Icon name="grid" size={18} color={colors.cyan} strokeWidth={1.6} />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.8}
                  style={styles.viewAllLabel}
                >
                  {t('home.viewAll')}
                </Text>
              </Chunky>
              <Chunky
                onPress={onCustomize}
                label={t('home.customizeTitle')}
                tone="violet"
                style={styles.customizeShell}
                faceStyle={styles.customizeFace}
              >
                <Icon name="sliders" size={19} color={colors.cyan} strokeWidth={1.6} />
              </Chunky>
            </View>
          )}
        </View>
      ) : null}

      {hide('recent') ? null : (
      <View style={styles.recentCard}>
        <View style={styles.recentHeader}>
          <Text style={styles.sectionLabel}>{t('home.recent')}</Text>
          <Pressable onPress={onHistory} hitSlop={10}>
            <Text style={styles.displayLink}>{t('home.viewHistory')}</Text>
          </Pressable>
        </View>

        {recent.length === 0 ? (
          <Text style={styles.recentEmpty}>{t('home.noRecent')}</Text>
        ) : (
          recent.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setPending(item.label)}
              accessibilityRole="button"
              accessibilityLabel={`Usar ${item.label}`}
              style={({ pressed }) => [styles.recentRow, pressed && { opacity: 0.7 }]}
            >
              <Text numberOfLines={1} style={styles.recentExpression}>
                {item.label}
              </Text>
              <Text style={styles.recentValue}>
                {formatValue(item.value, decimalSeparator)}
              </Text>
            </Pressable>
          ))
        )}
      </View>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() =>
  StyleSheet.create({
    scroll: { flex: 1, backgroundColor: colors.bg },
    content: { paddingHorizontal: spacing.md, gap: spacing.sm },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 44,
    },
    wordmark: { width: 104, height: 34 },
    headerActions: { flexDirection: 'row', gap: 6 },
    shell: {
      borderWidth: 1,
      borderRadius: radius.md,
      padding: 3,
      backgroundColor: colors.bg,
    },
    shellPressed: { transform: [{ translateY: 1 }] },
    face: {
      borderWidth: 1,
      borderBottomWidth: 2,
      borderRadius: radius.md - 4,
    },
    iconShell: { width: 44, height: 44, borderRadius: radius.sm, padding: 2 },
    iconFace: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.sm - 3,
      borderBottomWidth: 2,
    },
    displayShell: { marginTop: spacing.xs },
    displayFace: { padding: spacing.md, gap: 4 },
    displayError: { borderColor: colors.danger, borderBottomColor: colors.danger },
    displayTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    displayLabel: { ...type.sectionLabel, color: colors.cyan },
    displayLink: { ...type.caption, color: colors.textSecondary, paddingVertical: 6 },
    shortcutsHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 2,
    },
    recentLinks: { flexDirection: 'row', alignItems: 'center', gap: 14 },
    calcLink: { ...type.caption, fontSize: 14, color: colors.textSecondary },
    displayExpression: { ...type.formula, color: colors.cyanSoft, marginTop: 6, minHeight: 22 },
    displayValue: {
      fontFamily: fonts.monoBold,
      fontSize: 34,
      letterSpacing: -1,
      color: colors.text,
      textAlign: 'right',
    },
    controls: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
    controlShell: { width: 54, height: 44, borderRadius: radius.sm, padding: 2 },
    controlFace: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radius.sm - 3,
    },
    controlLabel: { fontFamily: fonts.mono, fontSize: 15, color: colors.text },
    padArea: { flexDirection: 'row', gap: 8 },
    squareColumn: { width: 92, gap: 8 },
    squareShell: { flex: 1, minHeight: 62 },
    squareFace: {
      flex: 1,
      alignItems: 'flex-start',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    squareLabel: { ...type.caption, color: colors.text, lineHeight: 14 },
    pad: { flex: 1, gap: 6 },
    padRow: { flexDirection: 'row', gap: 6 },
    keyShell: { flex: 1, aspectRatio: 1, padding: 3 },
    keyFace: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    equalsFace: { backgroundColor: withAlpha(colors.accent, 0.16) },
    keyLabel: { fontFamily: fonts.monoMedium, fontSize: 20, color: colors.cyanSoft },
    operatorLabel: { color: colors.accent },
    equalsLabel: { color: colors.accentBright },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    wideShell: { width: '48%', minHeight: 54, padding: 3 },
    allToolsCell: { width: '48%', flexDirection: 'row', alignItems: 'stretch', gap: 6 },
    allToolsCellFull: { width: '100%' },
    allToolsShell: { flex: 1, minHeight: 54, padding: 3 },
    allToolsFace: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 8,
    },
    viewAllLabel: {
      ...type.caption,
      fontSize: 13,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
      color: colors.text,
      flexShrink: 1,
    },
    customizeShell: { width: 44, minHeight: 54, padding: 3 },
    customizeFace: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    wideFace: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
    },
    wideLabel: { ...type.caption, color: colors.text, flex: 1 },
    recentCard: {
      padding: spacing.md,
      borderWidth: 1,
      borderBottomWidth: 2,
      borderColor: withAlpha(colors.violetDeep, 0.8),
      borderBottomColor: withAlpha(colors.violetDeep, 0.95),
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      gap: 6,
    },
    recentHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    sectionLabel: { ...type.sectionLabel, color: colors.textSecondary },
    recentEmpty: { ...type.bodySmall, color: colors.textMuted },
    recentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      minHeight: 44,
      paddingVertical: 8,
      borderTopWidth: 1,
      borderTopColor: withAlpha(colors.border, 0.5),
    },
    recentExpression: { ...type.formula, fontSize: 14, color: colors.textSecondary, flex: 1 },
    recentValue: { fontFamily: fonts.monoMedium, fontSize: 15, color: colors.gold },
  }),
);

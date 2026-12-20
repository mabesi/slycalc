import { colors, createThemedStyles, withAlpha, glow } from '@/theme/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { useCalcBridge } from './bridge';
import { useHistoryStore } from './historyStore';
import { formatValue } from './formatValue';
import { useHomePrefs } from './homePrefs';
import { useHomeScale } from './HomeScale';
import { Icon } from './icons';

interface HomeFooterProps {
  onAllTools: () => void;
  onHistory: () => void;
  onCustomize: () => void;
}

export function HomeFooter({ onAllTools, onHistory, onCustomize }: HomeFooterProps) {
  const s = useHomeScale();
  const { t, decimalSeparator } = useTranslation();
  const items = useHistoryStore((state) => state.items);
  const recent = items.slice(0, 2);
  const hiddenSections = useHomePrefs((state) => state.hiddenSections);
  const showAllTools = !hiddenSections.includes('allTools');
  const showRecent = !hiddenSections.includes('recent');
  const setPending = useCalcBridge((state) => state.setPending);

  return (
    <View style={[styles.footer, { left: 16 * s, right: 16 * s, bottom: 14 * s }]}>
      {showAllTools ? (
        <Pressable
          onPress={onAllTools}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.allTools,
            { height: 52 * s, borderRadius: 12 * s, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Text style={[styles.allToolsLabel, { fontSize: 22 * s }]}>{t('home.allTools')}</Text>
          <Text style={[styles.chevron, { fontSize: 21 * s }]}>›</Text>
        </Pressable>
      ) : null}

      {showRecent ? (
        <>
          <View style={[styles.recentHeader, { marginTop: (showAllTools ? 14 : 0) * s }]}>
            <Text style={[styles.sectionLabel, { fontSize: 13 * s }]}>{t('home.recent')}</Text>
            <View style={[styles.links, { gap: 12 * s }]}>
              <Pressable onPress={onCustomize} hitSlop={8} style={styles.linkButton}>
                <Text style={[styles.link, { fontSize: 12.5 * s }]}>{t('home.customize')}</Text>
              </Pressable>
              <Pressable onPress={onHistory} hitSlop={8} style={styles.linkButton}>
                <Text style={[styles.link, { fontSize: 12.5 * s }]}>{t('home.viewHistory')}</Text>
              </Pressable>
            </View>
          </View>

          {recent.length > 0 ? (
        <View style={[styles.chips, { marginTop: 8 * s, gap: 8 * s }]}>
          {recent.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => setPending(item.label)}
              accessibilityRole="button"
              accessibilityLabel={`Usar ${item.label}`}
              style={({ pressed }) => [
                styles.chip,
                { borderRadius: 12 * s, padding: 10 * s, opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <Icon name="descontos" size={14 * s} color={colors.cyan} strokeWidth={1.7} />
              <Text style={[styles.chipValue, { fontSize: 17.5 * s }]}>
                {formatValue(item.value, decimalSeparator)}
              </Text>
              <Text numberOfLines={1} style={[styles.chipLabel, { fontSize: 13.5 * s }]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={[styles.empty, { marginTop: 8 * s, padding: 12 * s, borderRadius: 12 * s }]}>
          <Text style={[styles.emptyTitle, { fontSize: 14 * s }]}>{t('home.noRecent')}</Text>
          <Text style={[styles.emptyHint, { fontSize: 12 * s }]}>{t('home.recentHint')}</Text>
        </View>
      )}
        </>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  footer: { position: 'absolute' },
  allTools: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    backgroundColor: withAlpha(colors.surfaceElevated, 0.86),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.5),
  },
  allToolsLabel: {
    fontFamily: fonts.display,
    color: colors.text,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    textShadowColor: glow(colors.cyanDeep, 0.6),
    textShadowRadius: 9,
  },
  chevron: { color: colors.cyan, fontFamily: fonts.ui },
  recentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  links: { flexDirection: 'row', alignItems: 'center' },
  sectionLabel: {
    fontFamily: fonts.mono,
    color: colors.cyan,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
  },
  link: { fontFamily: fonts.mono, color: colors.cyan, letterSpacing: 0.4 },
  linkButton: { minHeight: 36, justifyContent: 'center' },
  chips: { flexDirection: 'row' },
  chip: {
    flex: 1,
    minWidth: 0,
    backgroundColor: withAlpha(colors.violetDeepest, 0.72),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.4),
  },
  chipValue: {
    fontFamily: fonts.monoMedium,
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.7),
    textShadowRadius: 8,
    marginTop: 4,
  },
  chipLabel: { fontFamily: fonts.syne, color: colors.violet, marginTop: 2 },
  empty: {
    backgroundColor: withAlpha(colors.surfaceElevated, 0.6),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.3),
  },
  emptyTitle: { fontFamily: fonts.syne, color: colors.violet },
  emptyHint: { fontFamily: fonts.syne, color: colors.textSecondary, marginTop: 2 },
}));

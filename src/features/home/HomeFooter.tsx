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
import { toolDef } from './tools';

interface HomeFooterProps {
  onAllTools: () => void;
  onHistory: () => void;
  onCustomize: () => void;
}

const RECENT_LIMIT = 5;

export function HomeFooter({ onAllTools, onHistory, onCustomize }: HomeFooterProps) {
  const s = useHomeScale();
  const { t, decimalSeparator } = useTranslation();
  const items = useHistoryStore((state) => state.items);
  const recent = items.slice(0, RECENT_LIMIT);
  const hiddenSections = useHomePrefs((state) => state.hiddenSections);
  const showAllTools = !hiddenSections.includes('allTools');
  const showRecent = !hiddenSections.includes('recent');
  const setPending = useCalcBridge((state) => state.setPending);

  return (
    <View style={[styles.footer, { marginHorizontal: 16 * s, marginTop: 20 * s }]}>
      {showAllTools ? (
        <View style={[styles.allToolsRow, { gap: 8 * s }]}>
          <Pressable
            onPress={onAllTools}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.allTools,
              { height: 52 * s, borderRadius: 12 * s, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={[styles.allToolsLabel, { fontSize: 22 * s }]}
            >
              {t('home.allTools')}
            </Text>
            <Text style={[styles.chevron, { fontSize: 21 * s }]}>›</Text>
          </Pressable>
          <Pressable
            onPress={onCustomize}
            accessibilityRole="button"
            accessibilityLabel={t('home.customizeTitle')}
            style={({ pressed }) => [
              styles.customizeButton,
              {
                width: 52 * s,
                height: 52 * s,
                borderRadius: 12 * s,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Icon name="sliders" size={24 * s} color={colors.cyan} strokeWidth={1.7} />
          </Pressable>
        </View>
      ) : null}

      {showRecent ? (
        <>
          <View style={[styles.recentHeader, { marginTop: (showAllTools ? 16 : 0) * s }]}>
            <Text style={[styles.sectionLabel, { fontSize: 13 * s }]}>{t('home.recent')}</Text>
            <Pressable onPress={onHistory} hitSlop={8} style={styles.linkButton}>
              <Text style={[styles.link, { fontSize: 12.5 * s }]}>{t('home.viewHistory')}</Text>
            </Pressable>
          </View>

          {recent.length > 0 ? (
            <View style={[styles.recentList, { marginTop: 8 * s, gap: 8 * s }]}>
              {recent.map((item) => {
                const tool = toolDef(item.toolId);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setPending(item.label)}
                    accessibilityRole="button"
                    accessibilityLabel={`Usar ${item.label}`}
                    style={({ pressed }) => [
                      styles.recentRow,
                      {
                        borderRadius: 12 * s,
                        paddingVertical: 10 * s,
                        paddingHorizontal: 12 * s,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <View style={styles.recentIcon}>
                      <Icon
                        name={tool?.icon ?? 'history'}
                        size={17 * s}
                        color={colors.cyan}
                        strokeWidth={1.7}
                      />
                    </View>
                    <View style={styles.recentBody}>
                      <Text
                        numberOfLines={1}
                        style={[styles.recentExpression, { fontSize: 13.5 * s }]}
                      >
                        {item.label}
                      </Text>
                      <Text style={[styles.chipValue, { fontSize: 17.5 * s }]}>
                        {formatValue(item.value, decimalSeparator)}
                      </Text>
                    </View>
                    <Text style={[styles.chevron, { fontSize: 18 * s }]}>›</Text>
                  </Pressable>
                );
              })}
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
  footer: {},
  allToolsRow: { flexDirection: 'row', alignItems: 'center' },
  allTools: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 14,
    backgroundColor: withAlpha(colors.surfaceElevated, 0.86),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.5),
  },
  customizeButton: {
    alignItems: 'center',
    justifyContent: 'center',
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
  recentList: {},
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: withAlpha(colors.violetDeepest, 0.72),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.4),
  },
  recentIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.3),
    backgroundColor: withAlpha(colors.cyanShadow, 0.12),
  },
  recentBody: { flex: 1, minWidth: 0 },
  recentExpression: { fontFamily: fonts.syne, color: colors.violet },
  chipValue: {
    fontFamily: fonts.monoMedium,
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.7),
    textShadowRadius: 8,
    marginTop: 2,
  },
  empty: {
    backgroundColor: withAlpha(colors.surfaceElevated, 0.6),
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.3),
  },
  emptyTitle: { fontFamily: fonts.syne, color: colors.violet },
  emptyHint: { fontFamily: fonts.syne, color: colors.textSecondary, marginTop: 2 },
}));

import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/themeStore';
import { Icon } from '@/features/home/icons';
import { useHomePrefs } from '@/features/home/homePrefs';
import { TOOL_DEFS } from '@/features/home/tools';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

export default function ToolsScreen() {
  useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const favorites = useHomePrefs((state) => state.favorites);
  const toggleFavorite = useHomePrefs((state) => state.toggleFavorite);

  const tools = [...TOOL_DEFS].sort(
    (first, second) =>
      Number(favorites.includes(second.id)) - Number(favorites.includes(first.id)),
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
        >
          <Icon name="back" size={18} color={colors.violetSoft} strokeWidth={1.8} />
        </Pressable>
        <Text style={styles.title}>{t('home.allTools')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {tools.map((tool) => {
          const favorite = favorites.includes(tool.id);
          return (
            <View key={tool.id} style={styles.row}>
              <Pressable
                onPress={() => router.push(tool.route as never)}
                accessibilityRole="button"
                accessibilityLabel={t(tool.labelKey)}
                style={({ pressed }) => [styles.rowMain, pressed && { opacity: 0.65 }]}
              >
                <View style={styles.rowIcon}>
                  <Icon name={tool.icon} size={22} color={colors.cyan} strokeWidth={1.6} />
                </View>
                <View style={styles.rowBody}>
                  <Text style={styles.rowTitle}>{t(tool.labelKey)}</Text>
                  <Text style={styles.rowDescription}>{t(tool.descriptionKey)}</Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </Pressable>
              <Pressable
                onPress={() => toggleFavorite(tool.id)}
                accessibilityRole="button"
                accessibilityLabel={t(favorite ? 'tools.favoriteRemove' : 'tools.favoriteAdd')}
                hitSlop={8}
                style={({ pressed }) => [styles.star, pressed && { opacity: 0.6 }]}
              >
                <Icon
                  name={favorite ? 'starFilled' : 'star'}
                  size={20}
                  color={favorite ? colors.gold : colors.violet}
                  strokeWidth={1.6}
                />
              </Pressable>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
  },
  title: {
    ...type.screenTitle,
    color: colors.text,
    textShadowColor: glow(colors.cyanDeep, 0.55),
    textShadowRadius: 10,
  },
  content: { paddingTop: spacing.sm, paddingBottom: spacing.xl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.22),
  },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    paddingLeft: spacing.sm,
    paddingRight: spacing.xs,
  },
  star: { paddingHorizontal: spacing.sm, paddingVertical: 14 },
  rowIcon: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
    backgroundColor: withAlpha(colors.violetShadow, 0.18),
  },
  rowBody: { flex: 1, minWidth: 0 },
  rowTitle: { ...type.listTitle, color: colors.text },
  rowDescription: {
    ...type.bodySmall,
    color: colors.violet,
    marginTop: 3,
  },
  chevron: { color: colors.cyan, fontSize: 22 },
}));

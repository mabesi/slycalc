import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/themeStore';
import { Icon, type IconName } from '@/features/home/icons';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

interface ToolEntry {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  pending?: boolean;
}

const TOOLS: ToolEntry[] = [
  { id: 'descontos', icon: 'descontos', title: 'tool.descontos', description: 'help.descontos' },
  { id: 'comparador', icon: 'comparador', title: 'tool.comparador', description: 'help.comparador' },
  { id: 'divisao', icon: 'cupom', title: 'tool.divisao', description: 'help.divisao' },
  { id: 'parcelas', icon: 'parcelas', title: 'tool.parcelas', description: 'help.parcelas' },
  { id: 'conversores', icon: 'conversores', title: 'tool.conversores', description: 'help.conversores' },
  { id: 'combustivel', icon: 'combustivel', title: 'tool.combustivel', description: 'help.combustivel' },
  { id: 'regra3', icon: 'regra3', title: 'tool.regra3', description: 'help.regra3' },
  { id: 'orcamento', icon: 'orcamento', title: 'tool.orcamento', description: 'help.orcamento' },
  { id: 'margem', icon: 'margem', title: 'tool.margem', description: 'help.margem' },
  { id: 'datas', icon: 'datas', title: 'tool.datas', description: 'help.datas' },
  { id: 'areas', icon: 'areas', title: 'tool.areas', description: 'help.areas' },
];

export default function ToolsScreen() {
  useTheme();
  const router = useRouter();
  const { t } = useTranslation();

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
        {TOOLS.map((tool) => (
          <Pressable
            key={tool.id}
            onPress={() => router.push(`/tool/${tool.id}` as never)}
            disabled={tool.pending}
            accessibilityRole="button"
            accessibilityLabel={t(tool.title)}
            style={({ pressed }) => [
              styles.row,
              tool.pending && styles.rowPending,
              pressed && { opacity: 0.65 },
            ]}
          >
            <View style={styles.rowIcon}>
              <Icon name={tool.icon} size={22} color={colors.cyan} strokeWidth={1.6} />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>{t(tool.title)}</Text>
              <Text style={styles.rowDescription}>{t(tool.description)}</Text>
            </View>
            {tool.pending ? (
              <Text style={styles.badge}>{t('tools.comingSoon')}</Text>
            ) : (
              <Text style={styles.chevron}>›</Text>
            )}
          </Pressable>
        ))}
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
    gap: spacing.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: withAlpha(colors.violetDeep, 0.22),
  },
  rowPending: { opacity: 0.55 },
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
  badge: {
    ...type.caption,
    color: colors.pink,
    borderWidth: 1,
    borderColor: withAlpha(colors.pinkDeep, 0.45),
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  chevron: { color: colors.cyan, fontSize: 22 },
}));

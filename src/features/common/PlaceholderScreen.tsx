import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { Icon } from '@/features/home/icons';

interface PlaceholderScreenProps {
  title: string;
  description?: string;
}

export function PlaceholderScreen({ title, description }: PlaceholderScreenProps) {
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
        <Text style={styles.title}>{title}</Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.kicker}>{t('calculator.placeholder')}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  header: { height: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: withAlpha(colors.violetDeep, 0.55),
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    letterSpacing: 1.5,
    color: colors.text,
    textShadowColor: glow(colors.cyanDeep, 0.55),
    textShadowRadius: 10,
  },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  kicker: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.cyan,
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 8,
  },
  description: {
    maxWidth: 280,
    textAlign: 'center',
    fontFamily: fonts.ui,
    fontSize: 15,
    lineHeight: 22,
    color: colors.violet,
  },
}));

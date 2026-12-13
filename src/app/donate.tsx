import { useRouter } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useState } from 'react';

import { useTheme } from '@/theme/themeStore';
import { RewardedAdCard } from '@/features/donation/RewardedAdCard';

import { Icon } from '@/features/home/icons';
import { useTranslation } from '@/i18n/useTranslation';
import { colors, createThemedStyles, radius, withAlpha, spacing, glow } from '@/theme/tokens';
import { type } from '@/theme/typography';

const DONATE_URL = 'https://apps.mabesi.dev/donate';

export default function DonateScreen() {
  useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const [error, setError] = useState<string | null>(null);

  const donate = async () => {
    setError(null);
    try {
      const supported = await Linking.canOpenURL(DONATE_URL);
      if (!supported) throw new Error('unsupported');
      await Linking.openURL(DONATE_URL);
    } catch {
      setError(t('donation.error'));
    }
  };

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
        <Text style={styles.title}>{t('donation.title')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heart}>
            <Icon name="heart" size={54} color={colors.heart} strokeWidth={1.5} />
          </View>
          <Text style={styles.heroTitle}>{t('donation.hero')}</Text>
          <Text style={styles.intro}>{t('donation.intro')}</Text>
        </View>

        <Pressable
          onPress={donate}
          accessibilityRole="button"
          accessibilityLabel={t('donation.button')}
          style={({ pressed }) => [styles.donateButton, pressed && { opacity: 0.75 }]}
        >
          <Icon name="heart" size={20} color={colors.onGold} strokeWidth={1.8} />
          <Text style={styles.donateLabel}>{t('donation.button')}</Text>
        </Pressable>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.methods}>
          <Text style={styles.methodsLabel}>{t('donation.methods')}</Text>
        </View>

        <RewardedAdCard />

        <Text style={styles.note}>{t('donation.note')}</Text>
        <Text style={styles.privacy}>{t('donation.privacy')}</Text>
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
  content: { paddingTop: spacing.xl, paddingBottom: spacing.xl },
  hero: { alignItems: 'center' },
  heart: {
    width: 104,
    height: 104,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: withAlpha(colors.heart, 0.6),
    backgroundColor: withAlpha(colors.dangerDeep, 0.16),
  },
  heroTitle: {
    ...type.screenTitle,
    color: colors.text,
    marginTop: spacing.lg,
    textAlign: 'center',
    textShadowColor: glow(colors.cyanDeep, 0.55),
    textShadowRadius: 10,
  },
  intro: {
    ...type.body,
    color: colors.violet,
    textAlign: 'center',
    marginTop: spacing.md,
    maxWidth: 320,
  },
  donateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 54,
    marginTop: spacing.xl,
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
    borderWidth: 1,
    borderColor: colors.goldSoft,
  },
  donateLabel: { ...type.button, color: colors.onGold, fontSize: 18 },
  error: { ...type.bodySmall, color: colors.danger, textAlign: 'center', marginTop: spacing.md },
  methods: {
    marginTop: spacing.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: withAlpha(colors.cyanDeep, 0.5),
    backgroundColor: withAlpha(colors.cyanShadow, 0.12),
    borderRadius: radius.sm,
  },
  methodsLabel: { ...type.bodySmall, color: colors.cyanSoft, textAlign: 'center' },
  note: { ...type.bodySmall, color: colors.textSecondary, marginTop: spacing.lg, textAlign: 'center' },
  privacy: { ...type.caption, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },
}));

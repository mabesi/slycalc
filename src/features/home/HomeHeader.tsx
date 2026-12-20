import { colors, createThemedStyles } from '@/theme/tokens';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { useTheme } from '@/theme/themeStore';
import { fonts } from '@/theme/fonts';
import { Icon, type IconName } from './icons';
import { PulseHeart } from './PulseHeart';
import { useHomeScale } from './HomeScale';

const wordmark = require('../../../assets/images/wordmark.png');

interface HeaderButtonProps {
  icon: IconName;
  label: string;
  color: string;
  left?: number;
  right?: number;
  onPress: () => void;
}

function HeaderButton({ icon, label, color, left, right, onPress }: HeaderButtonProps) {
  const s = useHomeScale();
  const size = 34 * s;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={10}
      style={({ pressed }) => [
        styles.button,
        { left, right, top: 18 * s, width: size, height: size, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      {icon === 'heart' ? (
        <PulseHeart size={24 * s} color={color} strokeWidth={1.5} />
      ) : (
        <Icon name={icon} size={24 * s} color={color} strokeWidth={1.5} />
      )}
    </Pressable>
  );
}

interface HomeHeaderProps {
  onLanguage: () => void;
}

export function HomeHeader({ onLanguage }: HomeHeaderProps) {
  const router = useRouter();
  const s = useHomeScale();
  const { t } = useTranslation();
  const { mode } = useTheme();

  return (
    <>
      <Image
        source={wordmark}
        contentFit="contain"
        tintColor={mode === 'light' ? colors.text : undefined}
        style={{
          position: 'absolute',
          top: 7 * s,
          left: (390 * s - 132 * s) / 2,
          width: 132 * s,
          height: 50 * s,
        }}
      />

      <Text
        style={{
          position: 'absolute',
          top: 57 * s,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: fonts.ui,
          fontSize: 11.5 * s,
          letterSpacing: 0.6,
          color: colors.cyanSoft,
        }}
      >
        {t('app.tagline')}
      </Text>

      <HeaderButton
        icon="globe"
        left={14 * s}
        onPress={onLanguage}
        label={t('language.title')}
        color={colors.cyan}
      />
      <HeaderButton
        icon="heart"
        left={49 * s}
        onPress={() => router.push('/donate')}
        label={t('donation.title')}
        color={colors.heart}
      />
      <HeaderButton
        icon="help"
        right={49 * s}
        onPress={() => router.push('/help')}
        label={t('help.title')}
        color={colors.cyan}
      />
      <HeaderButton
        icon="sliders"
        right={14 * s}
        onPress={() => router.push('/settings')}
        label={t('settings.title')}
        color={colors.cyan}
      />
    </>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  button: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
}));

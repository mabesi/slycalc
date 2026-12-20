import { colors, createThemedStyles, withAlpha, glow } from '@/theme/tokens';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { useHomeScale } from './HomeScale';

interface PrismDisplayProps {
  expression: string;
  value: string;
  error: string | null;
  onPress?: () => void;
}

export function PrismDisplay({ expression, value, error, onPress }: PrismDisplayProps) {
  const s = useHomeScale();
  const { t } = useTranslation();

  return (
    <>
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? 'Abrir calculadora' : undefined}
      style={[
        styles.panel,
        {
          left: 40 * s,
          right: 40 * s,
          top: 166 * s,
          height: 84 * s,
          borderRadius: 6 * s,
          paddingHorizontal: 10 * s,
          borderColor: error ? withAlpha(colors.danger, 0.55) : withAlpha(colors.cyanDeep, 0.65),
        },
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.7}
        style={[styles.expression, { fontSize: 15 * s }]}
      >
        {expression || ' '}
      </Text>
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.4}
        style={[styles.value, { fontSize: 34 * s }]}
      >
        {value}
      </Text>
    </Pressable>

    {onPress ? (
      <Pressable
        onPress={onPress}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={({ pressed }) => [
          styles.hint,
          { top: 253 * s, height: 24 * s, opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <Text style={[styles.hintLabel, { fontSize: 12.5 * s }]}>
          {t('home.openCalc')} ›
        </Text>
      </Pressable>
    ) : null}
    </>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  panel: {
    position: 'absolute',
    backgroundColor: withAlpha(colors.panel, 0.86),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expression: {
    fontFamily: fonts.mono,
    color: colors.violet,
    letterSpacing: 0.2,
  },
  value: {
    fontFamily: fonts.syne,
    color: colors.gold,
    textShadowColor: glow(colors.goldDeep, 0.85),
    textShadowRadius: 12,
    letterSpacing: -0.6,
    lineHeight: 40,
  },
  hint: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintLabel: {
    fontFamily: fonts.mono,
    color: colors.cyanSoft,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    textShadowColor: glow(colors.cyanDeep, 0.7),
    textShadowRadius: 7,
  },
}));

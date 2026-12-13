import { colors, createThemedStyles, glow } from '@/theme/tokens';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { useHomeScale } from './HomeScale';
import { Icon } from './icons';
import { NODES } from './layout';

export function HexNodes() {
  const s = useHomeScale();
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <>
      {NODES.map((node) => (
        <Pressable
          key={node.id}
          onPress={() => router.push(node.route as never)}
          accessibilityRole="button"
          accessibilityLabel={t(node.labelKey)}
          style={({ pressed }) => [
            styles.hit,
            {
              left: (node.x - 24) * s,
              top: (node.y - 22) * s,
              width: 48 * s,
              height: 44 * s,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <Icon name={node.icon} size={34 * s} color={colors.goldWarm} strokeWidth={1.55} />
        </Pressable>
      ))}

      {NODES.map((node) => (
        <Text
          key={`${node.id}-label`}
          numberOfLines={1}
          style={[
            styles.label,
            {
              left: (node.x - 52) * s,
              top: node.labelTop * s,
              width: 104 * s,
              fontSize: 15 * s,
            },
          ]}
        >
          {t(node.labelKey)}
        </Text>
      ))}
    </>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  hit: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    textAlign: 'center',
    fontFamily: fonts.syne,
    color: colors.text,
    letterSpacing: -0.2,
    textShadowColor: glow(colors.cyanDeep, 0.35),
    textShadowRadius: 6,
  },
}));

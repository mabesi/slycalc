import { colors, createThemedStyles, glow } from '@/theme/tokens';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useTranslation } from '@/i18n/useTranslation';
import { fonts } from '@/theme/fonts';
import { MAX_HOME_TOOLS, useHomePrefs } from './homePrefs';
import { useHomeScale } from './HomeScale';
import { Icon } from './icons';
import { NODE_POSITIONS } from './layout';
import { toolDef } from './tools';

export function HexNodes() {
  const s = useHomeScale();
  const router = useRouter();
  const { t } = useTranslation();
  const order = useHomePrefs((state) => state.order).slice(0, MAX_HOME_TOOLS);

  const nodes = NODE_POSITIONS.map((position, index) => ({
    position,
    tool: toolDef(order[index]),
  })).filter((node): node is { position: (typeof NODE_POSITIONS)[number]; tool: NonNullable<ReturnType<typeof toolDef>> } => Boolean(node.tool));

  return (
    <>
      {nodes.map(({ position, tool }) => (
        <Pressable
          key={tool.id}
          onPress={() => router.push(tool.route as never)}
          accessibilityRole="button"
          accessibilityLabel={t(tool.labelKey)}
          style={({ pressed }) => [
            styles.hit,
            {
              left: (position.x - 28) * s,
              top: (position.y - 26) * s,
              width: 56 * s,
              height: 52 * s,
              opacity: pressed ? 0.6 : 1,
            },
          ]}
        >
          <Icon name={tool.icon} size={34 * s} color={colors.goldWarm} strokeWidth={1.55} />
        </Pressable>
      ))}

      {nodes.map(({ position, tool }) => (
        <Text
          key={`${tool.id}-label`}
          numberOfLines={1}
          style={[
            styles.label,
            {
              left: (position.x - 58) * s,
              top: position.labelTop * s,
              width: 116 * s,
              fontSize: 16 * s,
            },
          ]}
        >
          {t(tool.labelKey)}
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

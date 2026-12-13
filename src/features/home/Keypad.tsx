import { colors, createThemedStyles, withAlpha } from '@/theme/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/theme/fonts';
import { useHomeScale } from './HomeScale';
import { KEY_ROWS } from './layout';

interface KeypadProps {
  onKey: (key: string) => void;
  separator: ',' | '.';
}

const OPERATORS = ['÷', '×', '−', '+'];

export function Keypad({ onKey, separator }: KeypadProps) {
  const s = useHomeScale();
  const size = 50 * s;
  const gap = 6 * s;

  return (
    <View style={[styles.pad, { left: 86 * s, top: 352 * s, gap }]}>
      {KEY_ROWS.map((row) => (
        <View key={row.join('')} style={{ flexDirection: 'row', gap }}>
          {row.map((key) => {
            const isOperator = OPERATORS.includes(key);
            const isEquals = key === '=';
            const label = key === 'sep' ? separator : key;

            return (
              <Pressable
                key={key}
                onPress={() => onKey(key)}
                accessibilityRole="button"
                accessibilityLabel={label}
                style={({ pressed }) => [
                  styles.key,
                  {
                    width: size,
                    height: size,
                    borderRadius: 9 * s,
                    opacity: pressed ? 0.75 : 1,
                  },
                  isEquals && styles.equalsKey,
                ]}
              >
                <Text
                  style={[
                    styles.keyLabel,
                    { fontSize: 22 * s },
                    isOperator && styles.operator,
                    isEquals && styles.equalsLabel,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  pad: { position: 'absolute' },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.surface, 0.74),
    borderWidth: 1,
    borderColor: withAlpha(colors.steel, 0.16),
  },
  keyLabel: {
    fontFamily: fonts.syne,
    color: colors.text,
    letterSpacing: -0.3,
  },
  operator: {
    fontFamily: fonts.audiowide,
    color: colors.goldWarm,
    letterSpacing: 0,
  },
  equalsKey: {
    backgroundColor: withAlpha(colors.accent, 0.22),
    borderColor: withAlpha(colors.accent, 0.5),
  },
  equalsLabel: {
    fontFamily: fonts.audiowide,
    color: colors.accentBright,
  },
}));

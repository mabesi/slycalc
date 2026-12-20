import { colors, createThemedStyles, withAlpha } from '@/theme/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/theme/fonts';
import { Icon } from './icons';
import { useHomeScale } from './HomeScale';

interface CalcControlsProps {
  onKey: (key: string) => void;
}

export function CalcControls({ onKey }: CalcControlsProps) {
  const s = useHomeScale();
  const width = 44 * s;
  const height = 38 * s;

  return (
    <View style={[styles.row, { top: 296 * s, gap: 12 * s }]}>
      {['C', '%', '⌫'].map((key) => (
        <Pressable
          key={key}
          onPress={() => onKey(key)}
          accessibilityRole="button"
          accessibilityLabel={key === '⌫' ? 'Apagar' : key}
          hitSlop={6}
          style={({ pressed }) => [
            styles.button,
            {
              width,
              height,
              borderRadius: 6 * s,
              opacity: pressed ? 0.65 : 1,
            },
          ]}
        >
          {key === '⌫' ? (
            <Icon name="backspace" size={18 * s} color={colors.text} strokeWidth={1.8} />
          ) : (
            <Text style={[styles.label, { fontSize: 16 * s }]}>{key}</Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: withAlpha(colors.borderStrong, 0.92),
    borderWidth: 1,
    borderColor: withAlpha(colors.steel, 0.22),
  },
  label: {
    fontFamily: fonts.mono,
    color: colors.text,
  },
}));

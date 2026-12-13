import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

import { HEART_PATH } from './icons';

interface PulseHeartProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
});

/**
 * Coração da doação: pulsa suavemente e preenche de vermelho no auge.
 * Desliga a animação quando o sistema pede menos movimento.
 */
export function PulseHeart({ size = 24, color = colors.heart, strokeWidth = 1.6 }: PulseHeartProps) {
  const [pulse] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) setReduceMotion(enabled);
      })
      .catch(() => undefined);
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) =>
      setReduceMotion(enabled),
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      pulse.setValue(0);
      return;
    }

    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let session: Animated.CompositeAnimation | undefined;

    const randomBetween = (min: number, max: number) =>
      Math.floor(Math.random() * (max - min + 1)) + min;

    const beat = () =>
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 700,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.delay(170),
      ]);

    const schedule = (delay: number) => {
      timeout = setTimeout(() => {
        if (cancelled) return;
        session = Animated.sequence([beat(), beat(), beat(), beat()]);
        session.start(({ finished }) => {
          if (!cancelled && finished) {
            schedule(randomBetween(60_000, 180_000));
          }
        });
      }, delay);
    };

    schedule(randomBetween(2000, 6000));

    return () => {
      cancelled = true;
      if (timeout) clearTimeout(timeout);
      session?.stop();
      pulse.setValue(0);
    };
  }, [pulse, reduceMotion]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] });
  const fillOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0, 0.8] });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d={HEART_PATH}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Animated.View style={[styles.fill, { opacity: fillOpacity }]}>
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d={HEART_PATH} fill={color} stroke="none" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

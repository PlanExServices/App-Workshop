import { useEffect, useMemo, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { C } from '@/lib/theme';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

const COLORS = [C.yellow, C.pink, C.green, C.blue, C.orange, '#FFFFFF'];

function Piece(props: { left: number; delay: number; dur: number; size: number; color: string; round: boolean }) {
  const { left, delay, dur, size, color, round } = props;
  const t = useRef(new Animated.Value(-40)).current;
  useEffect(() => {
    Animated.timing(t, {
      toValue: 780,
      duration: dur,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [t, dur, delay]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: `${left}%`,
        top: 0,
        width: size,
        height: size,
        borderRadius: round ? size / 2 : 3,
        backgroundColor: color,
        transform: [{ translateY: t }],
      }}
    />
  );
}

/** One-shot celebration confetti. Skipped when reduce-motion is on. */
export function Confetti({ count = 28 }: { count?: number }) {
  const reduce = usePrefersReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        delay: Math.random() * 700,
        dur: 1900 + Math.random() * 1100,
        size: 8 + Math.random() * 8,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        round: Math.random() > 0.5,
      })),
    [count]
  );
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { zIndex: 50, height: 700 }]} aria-hidden>
      {pieces.map((p, i) => (
        <Piece key={i} {...p} />
      ))}
    </View>
  );
}

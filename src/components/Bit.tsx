import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { C, chunky, chunkyShadowSmall } from '@/lib/theme';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

/** Bit the robot — the kid's inventor buddy, with a speech bubble. */
export function Bit({ line, emojiSize = 40 }: { line: string; emojiSize?: number }) {
  const reduce = usePrefersReducedMotion();
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduce) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 800, useNativeDriver: false }),
        Animated.timing(bob, { toValue: 0, duration: 800, useNativeDriver: false }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [bob, reduce]);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
      <Animated.View
        style={{
          transform: [
            { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) },
          ],
        }}
      >
        <View
          style={[
            {
              width: emojiSize + 24,
              height: emojiSize + 24,
              borderRadius: 999,
              backgroundColor: C.cream,
              alignItems: 'center',
              justifyContent: 'center',
            },
            chunky,
            chunkyShadowSmall,
          ]}
          accessibilityRole="image"
          accessibilityLabel="Bit the robot, your inventor buddy"
        >
          <Text style={{ fontSize: emojiSize }}>🤖</Text>
        </View>
      </Animated.View>
      <View
        style={[
          { flex: 1, backgroundColor: C.card, borderRadius: 18, padding: 12, marginBottom: 6 },
          chunky,
          chunkyShadowSmall,
        ]}
      >
        <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink, lineHeight: 23 }}>{line}</Text>
      </View>
    </View>
  );
}

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { View } from 'react-native';
import { C, chunky, chunkyShadow, radius } from '@/lib/theme';

/** A white "sticker" card with a chunky ink outline and offset shadow. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View
      style={[
        { backgroundColor: C.card, borderRadius: radius.card, padding: 16 },
        chunky,
        chunkyShadow,
        style,
      ]}
    >
      {children}
    </View>
  );
}

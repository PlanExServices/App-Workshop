import { Pressable, Text } from 'react-native';
import { C, chunky } from '@/lib/theme';

/** A compact word-tile / pill choice (used for sentence chips and budgets). */
export function Pill({
  label,
  emoji,
  selected,
  onPress,
}: {
  label: string;
  emoji?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          backgroundColor: selected ? C.yellow : C.card,
          borderRadius: 999,
          paddingHorizontal: 14,
          paddingVertical: 10,
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: 6,
        },
        chunky,
        selected ? { borderColor: C.pink, borderWidth: 4 } : null,
        pressed ? { transform: [{ translateX: 1 }, { translateY: 1 }] } : null,
      ]}
    >
      {emoji ? <Text style={{ fontSize: 18 }}>{emoji}</Text> : null}
      <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink }}>{label}</Text>
    </Pressable>
  );
}

import { Pressable, Text, View } from 'react-native';
import { C, chunky, chunkyShadowSmall } from '@/lib/theme';

/** A big tappable answer card with emoji, label, optional hint, selected state. */
export function ChoiceCard({
  emoji,
  label,
  hint,
  selected,
  onPress,
}: {
  emoji: string;
  label: string;
  hint?: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          backgroundColor: selected ? C.yellowSoft : C.card,
          borderRadius: 18,
          padding: 12,
          minHeight: 68,
        },
        chunky,
        chunkyShadowSmall,
        selected ? { borderColor: C.pink, borderWidth: 4 } : null,
        pressed ? { transform: [{ translateX: 2 }, { translateY: 2 }] } : null,
      ]}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 999,
          backgroundColor: selected ? C.yellow : C.cream,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ fontSize: 28 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink, lineHeight: 22 }}>{label}</Text>
        {hint ? (
          <Text style={{ fontSize: 13, color: C.muted, marginTop: 2, fontWeight: '600' }}>{hint}</Text>
        ) : null}
      </View>
      {selected ? (
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 999,
            backgroundColor: C.green,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel="Selected"
        >
          <Text style={{ color: C.greenDark, fontWeight: '900', fontSize: 16 }}>✓</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

import { Pressable, Text, View } from 'react-native';
import { C, chunky, chunkyShadowSmall, radius } from '@/lib/theme';

/** Universal top-left back button (52x52 chunky target) with optional title. */
export function TopBar({
  title,
  onBack,
  backLabel = 'Go back',
}: {
  title?: string;
  onBack: () => void;
  backLabel?: string;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={backLabel}
        onPress={onBack}
        style={({ pressed }) => [
          {
            width: 52,
            height: 52,
            borderRadius: radius.btn,
            backgroundColor: C.card,
            alignItems: 'center',
            justifyContent: 'center',
          },
          chunky,
          chunkyShadowSmall,
          pressed ? { transform: [{ translateX: 2 }, { translateY: 2 }] } : null,
        ]}
      >
        <Text style={{ fontSize: 22, color: C.ink }}>⬅️</Text>
      </Pressable>
      {title ? (
        <Text
          style={{
            color: C.white,
            fontWeight: '900',
            fontSize: 22,
            flex: 1,
            textShadowColor: C.ink,
            textShadowOffset: { width: 2, height: 2 },
            textShadowRadius: 0,
          }}
          numberOfLines={1}
        >
          {title}
        </Text>
      ) : null}
    </View>
  );
}

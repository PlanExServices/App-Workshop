import { Pressable, Text } from 'react-native';
import { C, chunky, chunkyShadowSmall, radius } from '@/lib/theme';

type Variant = 'primary' | 'secondary' | 'danger';

/** Big, thumb-friendly button (min 58px tall). Disabled buttons say why nearby. */
export function BigButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  const bg = variant === 'primary' ? C.yellow : variant === 'danger' ? C.danger : C.card;
  const fg = variant === 'danger' ? C.white : C.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 58,
          borderRadius: radius.btn,
          paddingHorizontal: 22,
          paddingVertical: 12,
          backgroundColor: bg,
          opacity: disabled ? 0.45 : 1,
        },
        chunky,
        disabled ? null : chunkyShadowSmall,
        pressed && !disabled
          ? { transform: [{ translateX: 2 }, { translateY: 2 }], opacity: 0.92 }
          : null,
      ]}
    >
      <Text style={{ color: fg, fontSize: 18, fontWeight: '900', letterSpacing: 0.3 }}>{label}</Text>
    </Pressable>
  );
}

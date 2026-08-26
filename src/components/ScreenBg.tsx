import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { C } from '@/lib/theme';

/**
 * Shared screen shell: playful gradient background, safe-area aware,
 * phone-width content column centered on larger screens (mobile-first).
 */
export function ScreenBg({
  children,
  scroll = true,
  keyboard = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
}) {
  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 48, flexGrow: 1 }}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={{ flex: 1, paddingHorizontal: 20 }}>{children}</View>
  );

  return (
    <LinearGradient colors={[C.bgTop, C.bgMid, C.bgBot]} style={{ flex: 1 }}>
      <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
        <View style={{ flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' }}>
          {keyboard ? (
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={{ flex: 1 }}
            >
              {body}
            </KeyboardAvoidingView>
          ) : (
            body
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

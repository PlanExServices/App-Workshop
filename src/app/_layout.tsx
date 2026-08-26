import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { C } from '@/lib/theme';
import { installWebHistoryGuard } from '@/lib/web-history-guard';

installWebHistoryGuard();

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: C.bgTop },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="mission" />
        <Stack.Screen name="blueprint" />
        <Stack.Screen name="blueprints" />
      </Stack>
    </ErrorBoundary>
  );
}

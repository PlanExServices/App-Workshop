import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { ScreenBg } from '@/components/ScreenBg';
import { C } from '@/lib/theme';

export default function NotFound() {
  const router = useRouter();
  return (
    <ScreenBg>
      <View style={{ marginTop: 60 }}>
        <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontSize: 40 }}>🚪</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: C.ink, marginTop: 8 }}>
            Oops! Wrong door.
          </Text>
          <Text style={{ fontSize: 14, color: C.muted, marginTop: 6, textAlign: 'center', lineHeight: 21 }}>
            This page doesn’t exist — but your ideas still do!
          </Text>
          <View style={{ marginTop: 14, alignSelf: 'stretch' }}>
            <BigButton label="🏠 Take me home" onPress={() => router.replace('/')} />
          </View>
        </Card>
      </View>
    </ScreenBg>
  );
}

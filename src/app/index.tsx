import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { BigButton } from '@/components/BigButton';
import { Bit } from '@/components/Bit';
import { Card } from '@/components/Card';
import { GrownUpsModal } from '@/components/GrownUpsModal';
import { ScreenBg } from '@/components/ScreenBg';
import { isMemoryOnly, listBlueprints } from '@/lib/storage';
import { C } from '@/lib/theme';

const HOW_IT_WORKS = [
  { emoji: '🐛', label: 'Spot a problem' },
  { emoji: '🎨', label: 'Sketch & pitch it' },
  { emoji: '📜', label: 'Get your portfolio' },
];

function Decor({ emoji, style, rot }: { emoji: string; style: object; rot: string }) {
  return (
    <Text
      aria-hidden
      importantForAccessibility="no"
      style={[
        { position: 'absolute', fontSize: 40, opacity: 0.5, transform: [{ rotate: rot }] },
        style,
      ]}
    >
      {emoji}
    </Text>
  );
}

export default function Home() {
  const router = useRouter();
  const [count, setCount] = useState<number | null>(null);
  const [memoryOnly, setMemoryOnly] = useState(false);
  const [grownUps, setGrownUps] = useState(false);

  useEffect(() => {
    listBlueprints()
      .then((list) => {
        setCount(list.length);
        setMemoryOnly(isMemoryOnly());
      })
      .catch(() => setCount(0));
  }, []);

  return (
    <ScreenBg>
      <Decor emoji="✏️" style={{ top: 40, left: -6 }} rot="-15deg" />
      <Decor emoji="💡" style={{ top: 24, right: 6 }} rot="12deg" />
      <Decor emoji="🚀" style={{ top: 210, right: -4 }} rot="18deg" />
      <Decor emoji="⭐" style={{ top: 420, left: -2 }} rot="-10deg" />

      <View style={{ paddingTop: 24, alignItems: 'center' }}>
        <Text
          style={{
            color: C.white,
            fontWeight: '900',
            fontSize: 14,
            letterSpacing: 3,
            textShadowColor: C.ink,
            textShadowOffset: { width: 2, height: 2 },
            textShadowRadius: 0,
          }}
        >
          WELCOME TO
        </Text>
        <Text
          style={{
            color: C.white,
            fontWeight: '900',
            fontSize: 38,
            textAlign: 'center',
            marginTop: 2,
            textShadowColor: C.ink,
            textShadowOffset: { width: 3, height: 3 },
            textShadowRadius: 0,
            transform: [{ rotate: '-2deg' }],
          }}
        >
          The App 🛠️ Workshop
        </Text>
        <Text
          style={{
            color: C.white,
            fontWeight: '700',
            fontSize: 16,
            textAlign: 'center',
            marginTop: 8,
            marginBottom: 18,
          }}
        >
          Design a REAL app — starting from a problem YOU see!
        </Text>
      </View>

      <Card>
        <Bit line="Hi! I'm Bit! Every amazing app started as a problem someone noticed. Ready to find yours? Press START MISSION! 🚀" />
      </Card>

      <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        {HOW_IT_WORKS.map((s, i) => (
          <View
            key={s.label}
            style={{
              flexBasis: '31%',
              flexGrow: 1,
              backgroundColor: i === 1 ? C.yellowSoft : C.card,
              borderRadius: 14,
              borderWidth: 3,
              borderColor: C.ink,
              padding: 8,
              alignItems: 'center',
              minHeight: 74,
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <Text style={{ fontSize: 20 }}>{s.emoji}</Text>
            <Text style={{ fontSize: 11, fontWeight: '800', color: C.ink, textAlign: 'center' }}>
              {i + 1}. {s.label}
            </Text>
          </View>
        ))}
      </View>

      {memoryOnly ? (
        <Card style={{ marginTop: 14, padding: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted }}>
            🧪 Preview mode: this window can’t save between visits — but your blueprints stay while it’s
            open.
          </Text>
        </Card>
      ) : null}

      {Platform.OS === 'web' ? (
        <Card style={{ marginTop: 14, padding: 12 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted }}>
            📱 The App Workshop is a mobile-only app — this browser build is a dev preview. Run it on a
            phone with Expo Go for the real thing!
          </Text>
        </Card>
      ) : null}

      <View style={{ marginTop: 18, gap: 12 }}>
        <BigButton
          label="🚀 START MISSION"
          onPress={() => router.push('/mission')}
          accessibilityHint="Start designing your app with Bit the robot"
        />
        <BigButton
          label={count !== null && count > 0 ? `📋 MY PORTFOLIOS (${count})` : '📋 MY PORTFOLIOS'}
          variant="secondary"
          onPress={() => router.push('/blueprints')}
          accessibilityHint="See the app portfolios you have saved"
        />
      </View>

      <View style={{ alignItems: 'center', marginTop: 26 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Information for grown-ups"
          onPress={() => setGrownUps(true)}
          style={{ padding: 10 }}
        >
          <Text style={{ color: C.white, fontWeight: '800', fontSize: 13, opacity: 0.9 }}>
            For grown-ups 🔒
          </Text>
        </Pressable>
      </View>

      <GrownUpsModal visible={grownUps} onClose={() => setGrownUps(false)} />
    </ScreenBg>
  );
}

import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { Confetti } from '@/components/Confetti';
import { ExportSheet } from '@/components/ExportSheet';
import { ScreenBg } from '@/components/ScreenBg';
import { SketchView } from '@/components/Sketch';
import { TopBar } from '@/components/TopBar';
import { getBlueprint } from '@/lib/storage';
import { chunky, chunkyShadow, C, radius } from '@/lib/theme';
import type { BlueprintSummary, SavedBlueprint } from '@/lib/domain/types';

function Row({ emoji, label, value, note }: { emoji: string; label: string; value: string; note?: string }) {
  return (
    <Card style={{ padding: 14 }}>
      <Text style={{ fontSize: 13, fontWeight: '900', color: C.muted, letterSpacing: 1 }}>
        {emoji} {label.toUpperCase()}
      </Text>
      <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink, marginTop: 4, lineHeight: 24 }}>
        {value}
      </Text>
      {note ? (
        <Text style={{ fontSize: 13, color: C.muted, marginTop: 6, lineHeight: 19, fontWeight: '600' }}>
          💡 {note}
        </Text>
      ) : null}
    </Card>
  );
}

/** 30-second pitch practice: big script + countdown. */
function PracticeOverlay({ pitch, onClose }: { pitch: string; onClose: () => void }) {
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, secondsLeft]);

  const done = secondsLeft <= 0;
  const pct = (secondsLeft / 30) * 100;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(36,30,78,0.8)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <View
          role="alertdialog"
          accessibilityLabel="Pitch practice"
          style={[
            { backgroundColor: C.card, borderRadius: radius.card, padding: 22, width: '100%', maxWidth: 420 },
            chunky,
            chunkyShadow,
          ]}
        >
          <Text style={{ fontSize: 20, fontWeight: '900', color: C.ink }}>🎤 Pitch practice!</Text>
          <Text style={{ fontSize: 13, color: C.muted, marginTop: 2, fontWeight: '700' }}>
            Read it out loud, slowly — like a famous inventor!
          </Text>
          <Text style={{ fontSize: 17, fontWeight: '800', color: C.ink, lineHeight: 26, marginTop: 12, fontStyle: 'italic' }}>
            {pitch}
          </Text>

          <View style={{ marginTop: 16 }}>
            <View style={{ height: 18, borderRadius: 999, borderWidth: 3, borderColor: C.ink, backgroundColor: C.cream, overflow: 'hidden' }}>
              <View style={{ width: `${pct}%`, height: '100%', backgroundColor: done ? C.green : C.yellow }} />
            </View>
            <Text style={{ textAlign: 'center', fontWeight: '900', fontSize: 22, color: C.ink, marginTop: 8 }}>
              {done ? "⏰ Time's up! GREAT job! 🎉" : `⏱️ ${secondsLeft} seconds left`}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <View style={{ flex: 1 }}>
              <BigButton
                label={done ? '🔄 Again' : running ? '⏸️ Pause' : '▶️ Start'}
                variant="secondary"
                onPress={() => {
                  if (done) {
                    setSecondsLeft(30);
                    setRunning(true);
                  } else {
                    setRunning(!running);
                  }
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <BigButton label="Done ✅" onPress={onClose} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function BlueprintScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; fresh?: string; from?: string }>();
  const [bp, setBp] = useState<SavedBlueprint | null>(null);
  const [missing, setMissing] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);

  useEffect(() => {
    const id = params.id;
    if (!id) {
      setMissing(true);
      return;
    }
    getBlueprint(String(id))
      .then((found) => {
        if (found) setBp(found);
        else setMissing(true);
      })
      .catch(() => setMissing(true));
  }, [params.id]);

  if (missing) {
    return (
      <ScreenBg>
        <Card style={{ marginTop: 40 }}>
          <Text style={{ fontSize: 22, fontWeight: '900', color: C.ink }}>🤔 Hmm…</Text>
          <Text style={{ fontSize: 15, color: C.muted, marginTop: 8, lineHeight: 22 }}>
            That portfolio wandered off! Let’s go make a new one.
          </Text>
          <View style={{ marginTop: 14 }}>
            <BigButton label="🛠 Design an app" onPress={() => router.replace('/mission')} />
          </View>
        </Card>
      </ScreenBg>
    );
  }

  if (!bp) {
    return (
      <ScreenBg>
        <Card style={{ marginTop: 40 }}>
          <Text style={{ fontSize: 18, fontWeight: '900', color: C.ink }}>Building your portfolio… 🏗️</Text>
        </Card>
      </ScreenBg>
    );
  }

  const s: BlueprintSummary = bp.summary;
  const date = new Date(bp.createdAt);
  const dateLine = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <ScreenBg>
      {params.fresh === '1' ? <Confetti /> : null}

      <TopBar
        backLabel="Go back"
        onBack={() => (params.from === 'list' ? router.replace('/blueprints') : router.replace('/'))}
      />

      <View style={{ alignItems: 'center', marginTop: 4, marginBottom: 12 }}>
        <Text
          style={{
            color: C.white,
            fontWeight: '900',
            fontSize: 30,
            textAlign: 'center',
            textShadowColor: C.ink,
            textShadowOffset: { width: 3, height: 3 },
            textShadowRadius: 0,
          }}
        >
          🎉 Your App Portfolio!
        </Text>
        <Text style={{ color: C.white, fontWeight: '700', fontSize: 15, marginTop: 4, textAlign: 'center' }}>
          Problem, idea, sketch, pitch, and test plan — you designed it ALL. High five! ✋
        </Text>
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: 20 }}>
        <Text style={{ fontSize: 40 }}>🏷️</Text>
        <Text style={{ fontSize: 28, fontWeight: '900', color: C.ink, textAlign: 'center', marginTop: 4 }}>
          {s.appName}
        </Text>
        <Text style={{ fontSize: 13, color: C.muted, fontWeight: '700', marginTop: 6 }}>
          Invented on {dateLine}
        </Text>
      </Card>

      <View style={{ gap: 10, marginTop: 10 }}>
        <Row emoji="🐛" label="The Problem" value={s.problemLine} />
        <Row emoji="🦸" label="The Heroes" value={s.heroLine} />
        <Row emoji="💡" label="The Big Idea" value={s.ideaLine} />
        <Row emoji="🧠" label="It Remembers" value={s.memoryLine} />
        <Row emoji="📶" label="It Works" value={s.whereLine} />
        <Row emoji="🚀" label="Sharing Plan" value={s.shareLine} note={s.shareNote} />
        <Row emoji="💰" label="Money Plan" value={s.moneyLine} note={s.moneyNote} />
        <Row emoji="⏰" label="Time Plan" value={s.timeLine} />
      </View>

      <Card style={{ marginTop: 10 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>🎨 The First Screen</Text>
        <View style={{ marginTop: 12 }}>
          <SketchView sketch={bp.answers?.sketch} appName={s.appName} />
        </View>
      </Card>

      {s.pitchLine ? (
        <Card style={{ marginTop: 10 }}>
          <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>🎤 My 30-Second Pitch</Text>
          <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink, lineHeight: 25, marginTop: 8, fontStyle: 'italic' }}>
            {s.pitchLine}
          </Text>
          <View style={{ marginTop: 12 }}>
            <BigButton label="🎤 Practice it!" variant="secondary" onPress={() => setPracticeOpen(true)} />
          </View>
        </Card>
      ) : null}

      {s.testPlan && s.testPlan.length > 0 ? (
        <Card style={{ marginTop: 10 }}>
          <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>🧪 Test Squad Plan</Text>
          {s.testPlan.map((row) => (
            <View key={row.label} style={{ flexDirection: 'row', marginTop: 10, gap: 8, alignItems: 'flex-start' }}>
              <Text style={{ fontSize: 20 }}>{row.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: '900', color: C.muted, letterSpacing: 1 }}>
                  {row.label.toUpperCase()}
                </Text>
                <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink, lineHeight: 22 }}>{row.value}</Text>
              </View>
            </View>
          ))}
        </Card>
      ) : null}

      <Card style={{ marginTop: 10, borderColor: C.ink, borderWidth: 4 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>🏁 The Final Script</Text>
        <Text style={{ fontSize: 12, color: C.muted, fontWeight: '700', marginTop: 2 }}>
          Assembled from ALL your answers — stamped by Bit 🤖
        </Text>
        {(
          [
            ['Name', s.finalScript.name],
            ['Tag Line', s.finalScript.tagline],
            ['Description', s.finalScript.description],
            ['Stack', s.finalScript.stack],
            ['What sets it apart', s.finalScript.differentiator],
          ] as [string, string][]
        ).map(([label, val]) => (
          <View key={label} style={{ marginTop: 10 }}>
            <Text style={{ fontSize: 12, fontWeight: '900', color: C.pinkDeep, letterSpacing: 1 }}>
              {label.toUpperCase()}:
            </Text>
            <Text style={{ fontSize: 15, fontWeight: '700', color: C.ink, lineHeight: 22, marginTop: 2 }}>
              {val}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={{ marginTop: 10 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>🏅 Badges earned</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {s.badges.map((b) => (
            <View
              key={b.label}
              style={{
                backgroundColor: C.yellowSoft,
                borderRadius: 999,
                borderWidth: 3,
                borderColor: C.ink,
                paddingHorizontal: 12,
                paddingVertical: 6,
                flexDirection: 'row',
                gap: 6,
              }}
            >
              <Text style={{ fontSize: 16 }}>{b.emoji}</Text>
              <Text style={{ fontSize: 13, fontWeight: '800', color: C.ink }}>{b.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card style={{ marginTop: 10 }}>
        <Text style={{ fontSize: 17, fontWeight: '900', color: C.ink }}>✅ Inventor To-Do</Text>
        {s.nextSteps.map((t, i) => (
          <Text key={t} style={{ fontSize: 15, color: C.ink, fontWeight: '700', marginTop: 8, lineHeight: 22 }}>
            {i + 1}. {t}
          </Text>
        ))}
      </Card>

      <Text style={{ textAlign: 'center', color: C.white, fontWeight: '700', fontSize: 12, marginTop: 14 }}>
        🔒 Your ideas stay on this device.
      </Text>

      <View style={{ gap: 10, marginTop: 14, marginBottom: 10 }}>
        <BigButton
          label="📤 Share / Export"
          onPress={() => setExportOpen(true)}
          accessibilityHint="Print your portfolio, save a PDF, or share it"
        />
        <BigButton label="🛠 Design another app" variant="secondary" onPress={() => router.replace('/mission')} />
        <BigButton label="📋 See all my portfolios" variant="secondary" onPress={() => router.replace('/blueprints')} />
        <Pressable accessibilityRole="button" accessibilityLabel="Go home" onPress={() => router.replace('/')} style={{ padding: 12, alignItems: 'center' }}>
          <Text style={{ color: C.white, fontWeight: '800', fontSize: 15 }}>🏠 Home</Text>
        </Pressable>
      </View>

      {s.pitchLine && practiceOpen ? (
        <PracticeOverlay pitch={s.pitchLine} onClose={() => setPracticeOpen(false)} />
      ) : null}
      <ExportSheet visible={exportOpen} blueprint={bp} onClose={() => setExportOpen(false)} />
    </ScreenBg>
  );
}

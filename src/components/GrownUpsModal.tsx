import { Modal, ScrollView, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { chunky, chunkyShadow, C, radius } from '@/lib/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={{ fontSize: 16, fontWeight: '900', color: C.ink }}>{title}</Text>
      <View style={{ marginTop: 4 }}>{children}</View>
    </View>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <Text style={{ fontSize: 14, color: C.muted, lineHeight: 21, marginTop: 4 }}>
      {'•  '}
      {children}
    </Text>
  );
}

/** Info sheet for parents/teachers: what the app does, privacy, and how the
 *  missions map to a professional build-intake spec. */
export function GrownUpsModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(36,30,78,0.7)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
        <View
          role="alertdialog"
          accessibilityLabel="Information for grown-ups"
          style={[
            { backgroundColor: C.card, borderRadius: radius.card, padding: 20, width: '100%', maxWidth: 430, maxHeight: '85%' },
            chunky,
            chunkyShadow,
          ]}
        >
          <ScrollView>
            <Text style={{ fontSize: 22, fontWeight: '900', color: C.ink }}>For Grown-ups 🔒</Text>

            <Section title="What is this?">
              <Text style={{ fontSize: 14, color: C.muted, lineHeight: 21 }}>
                The App Workshop walks 8–10 year olds through designing the foundation of a real app,
                starting from a problem they have noticed. They answer guided prompts, make a money and
                time plan, and finish with a saved “blueprint” plus an inventor to-do list.
              </Text>
              <Bullet>
                Blueprints can be printed as a worksheet, saved as a PDF (on phones), or shared as text —
                from the 📤 Share / Export button.
              </Bullet>
              <Bullet>
                Originality is nudged, not forced: “my own answer” inputs come first, quick picks second,
                and micro-questions (“when did you see it happen?”) feed the final script. One true detail
                on the problem step is required.
              </Bullet>
              <Bullet>
                The app is mobile-only. This browser build is a labeled dev preview — the product runs on
                phones (Expo Go).
              </Bullet>
            </Section>

            <Section title="Privacy (important)">
              <Bullet>No accounts, no ads, no analytics, no network calls.</Bullet>
              <Bullet>Everything stays on the device and can be deleted anytime from “My Blueprints”.</Bullet>
              <Bullet>Nothing is collected — so there is no children’s data to protect in the cloud.</Bullet>
            </Section>

            <Section title="How the missions map to a professional design spec">
              <Bullet>Problem → the core outcome seed (a real issue worth fixing)</Bullet>
              <Bullet>Heroes → primary user &amp; surface</Bullet>
              <Bullet>Big Idea sentence → input → transformation → observable result</Bullet>
              <Bullet>Brain Check → data classification (default: on-device only)</Bullet>
              <Bullet>Where &amp; When → connectivity / operating mode</Bullet>
              <Bullet>Sharing Plan → delivery target</Bullet>
              <Bullet>Money &amp; Time Plan → delivery and cost budgets</Bullet>
              <Bullet>Name It → project naming</Bullet>
              <Bullet>Sketch Your Screen → first-screen wireframing (saved as vector strokes)</Bullet>
              <Bullet>Build Your Pitch → value proposition / 30-second elevator pitch</Bullet>
              <Bullet>Test Squad Plan → user-testing plan (tester, task, observation, success criteria)</Bullet>
            </Section>

            <Section title="Budget notes">
              <Text style={{ fontSize: 14, color: C.muted, lineHeight: 21 }}>
                Fee figures shown to kids are rounded versions of real store fees (Google Play: about $25
                one-time; Apple Developer: about $99/year). These change over time — verify current prices
                before any real submission.
              </Text>
            </Section>

            <Section title="Run it">
              <Bullet>Phone with Expo Go: run “npm start”, scan the QR code.</Bullet>
              <Bullet>Web: “npm run web” — or “npm run export:web” for a static build.</Bullet>
              <Bullet>Tests: “npm test” · Types: “npm run typecheck”.</Bullet>
            </Section>
          </ScrollView>
          <View style={{ marginTop: 16 }}>
            <BigButton label="Close" variant="secondary" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

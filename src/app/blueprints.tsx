import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ScreenBg } from '@/components/ScreenBg';
import { TopBar } from '@/components/TopBar';
import { deleteBlueprint, isMemoryOnly, listBlueprints } from '@/lib/storage';
import { chunky, chunkyShadowSmall, C } from '@/lib/theme';
import type { SavedBlueprint } from '@/lib/domain/types';

export default function BlueprintList() {
  const router = useRouter();
  const [items, setItems] = useState<SavedBlueprint[] | null>(null);
  const [toDelete, setToDelete] = useState<SavedBlueprint | null>(null);
  const [memoryOnly, setMemoryOnly] = useState(false);

  const load = useCallback(() => {
    listBlueprints()
      .then((list) => {
        setItems(list);
        setMemoryOnly(isMemoryOnly());
      })
      .catch(() => setItems([]));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const confirmDelete = async (): Promise<void> => {
    if (!toDelete) return;
    try {
      await deleteBlueprint(toDelete.id);
    } catch {
      /* ignore — list refresh reflects truth */
    }
    setToDelete(null);
    load();
  };

  return (
    <ScreenBg>
      <TopBar title="📋 My Portfolios" backLabel="Go back home" onBack={() => router.replace('/')} />

      {memoryOnly ? (
        <Card style={{ padding: 12, marginBottom: 10 }}>
          <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted }}>
            🧪 Preview mode: blueprints only last while this window is open.
          </Text>
        </Card>
      ) : null}

      {items === null ? (
        <Card>
          <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink }}>Loading… ⚙️</Text>
        </Card>
      ) : items.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
          <Text style={{ fontSize: 40 }}>🚀</Text>
          <Text style={{ fontSize: 18, fontWeight: '900', color: C.ink, marginTop: 8, textAlign: 'center' }}>
            No portfolios yet!
          </Text>
          <Text style={{ fontSize: 14, color: C.muted, marginTop: 6, textAlign: 'center', lineHeight: 21 }}>
            Every inventor starts at zero. Let’s design your first app!
          </Text>
          <View style={{ marginTop: 14, alignSelf: 'stretch' }}>
            <BigButton label="🛠 Start a mission" onPress={() => router.push('/mission')} />
          </View>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((bp) => (
            <View
              key={bp.id}
              style={[
                { backgroundColor: C.card, borderRadius: 18, flexDirection: 'row', overflow: 'hidden' },
                chunky,
                chunkyShadowSmall,
              ]}
            >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Open portfolio ${bp.summary.appName}`}
            style={{ flex: 1, padding: 14 }}
            onPress={() => router.push({ pathname: '/blueprint', params: { id: bp.id, from: 'list' } })}
          >
                <Text style={{ fontSize: 18, fontWeight: '900', color: C.ink }}>{bp.summary.appName}</Text>
                <Text style={{ fontSize: 14, color: C.muted, marginTop: 4, lineHeight: 20 }} numberOfLines={2}>
                  🐛 {bp.summary.problemLine}
                </Text>
                <Text style={{ fontSize: 12, color: C.muted, marginTop: 6, fontWeight: '700' }}>
                  {new Date(bp.createdAt).toLocaleDateString()}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete portfolio ${bp.summary.appName}`}
                style={{
                  width: 64,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: '#FFE3E9',
                  borderLeftWidth: 3,
                  borderLeftColor: C.ink,
                }}
                onPress={() => setToDelete(bp)}
              >
                <Text style={{ fontSize: 24 }}>🗑️</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}

      <ConfirmDialog
        visible={toDelete !== null}
        title={`Delete “${toDelete?.summary.appName ?? ''}”?`}
        message="This portfolio will be gone forever. (Real inventors sometimes have to throw away ideas too!)"
        onConfirm={() => void confirmDelete()}
        onClose={() => setToDelete(null)}
      />
    </ScreenBg>
  );
}

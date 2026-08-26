import { Modal, Text, View } from 'react-native';
import { BigButton } from '@/components/BigButton';
import { chunky, chunkyShadow, C, radius } from '@/lib/theme';

/** Accessible confirmation dialog for destructive actions (no fake alerts). */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  if (!visible) return null;
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(36,30,78,0.65)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View
          role="alertdialog"
          accessibilityLabel={title}
          style={[
            { width: '100%', maxWidth: 380, backgroundColor: C.card, borderRadius: radius.card, padding: 20 },
            chunky,
            chunkyShadow,
          ]}
        >
          <Text style={{ fontSize: 20, fontWeight: '900', color: C.ink }}>{title}</Text>
          <Text style={{ fontSize: 15, color: C.muted, marginTop: 8, lineHeight: 22 }}>{message}</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
            <View style={{ flex: 1 }}>
              <BigButton label="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={{ flex: 1 }}>
              <BigButton label={confirmLabel} variant="danger" onPress={onConfirm} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

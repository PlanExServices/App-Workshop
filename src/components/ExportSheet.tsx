import { useState } from 'react';
import { Modal, Platform, Share, Text, TextInput, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { BigButton } from '@/components/BigButton';
import { Bit } from '@/components/Bit';
import { buildExportHtml, buildShareText } from '@/lib/domain/export';
import { chunky, chunkyShadowSmall, C, radius } from '@/lib/theme';
import type { SavedBlueprint } from '@/lib/domain/types';

/** Web print: hidden iframe + contentWindow.print(). Returns false when the
 * environment blocks it (e.g. sandboxed preview) so the UI can fall back. */
function webPrint(html: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    if (!doc) {
      iframe.remove();
      return false;
    }
    doc.open();
    doc.write(html);
    doc.close();
    window.setTimeout(() => {
      try {
        iframe.contentWindow?.print();
      } catch {
        /* blocked — caller already has honest messaging */
      }
      // Remove late so slow print dialogs still have content.
      window.setTimeout(() => iframe.remove(), 60_000);
    }, 250);
    return true; // attempt was scheduled (status explains both outcomes honestly)
  } catch {
    return false;
  }
}

export function ExportSheet({
  visible,
  blueprint,
  onClose,
}: {
  visible: boolean;
  blueprint: SavedBlueprint | null;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [showText, setShowText] = useState(false);
  const isNative = Platform.OS !== 'web';

  if (!blueprint) return null;

  const doPrint = async (): Promise<void> => {
    setStatus('🖨️ Getting your worksheet ready…');
    const html = buildExportHtml(blueprint);
    if (isNative) {
      try {
        await Print.printAsync({ html });
        setStatus('🎉 Sent to the printer!');
      } catch {
        setStatus('That print was cancelled — no worries!');
      }
      return;
    }
    const attempted = webPrint(html);
    setStatus(
      attempted
        ? '🎉 Check the print window! 💡 Tip: pick “Save as PDF” there to make a file. (Nothing opened? Your preview window blocks printing — open it in a real browser tab.)'
        : '🧪 Printing is blocked in this preview window. Open the preview in a normal browser tab and try again — or copy the words below!'
    );
  };

  const doPdf = async (): Promise<void> => {
    setStatus('📄 Making your PDF…');
    try {
      const { uri } = await Print.printToFileAsync({ html: buildExportHtml(blueprint) });
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        setStatus('Hmm, sharing files is not available on this device.');
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: `${blueprint.summary.appName} — App Blueprint`,
      });
      setStatus('🎉 PDF ready — save it or send it to someone awesome!');
    } catch {
      setStatus('Hmm, the PDF did not work this time. Try printing instead!');
    }
  };

  const doShareText = async (): Promise<void> => {
    const text = buildShareText(blueprint);
    setShowText(false);
    if (isNative) {
      try {
        await Share.share({ message: text, title: blueprint.summary.appName });
        setStatus('🎉 Shared!');
      } catch {
        setStatus('That share was cancelled.');
      }
      return;
    }
    try {
      const nav = navigator as Navigator & { clipboard?: { writeText(t: string): Promise<void> } };
      if (!nav.clipboard) throw new Error('no clipboard');
      await nav.clipboard.writeText(text);
      setStatus('📋 Copied! Paste it into any message or note.');
    } catch {
      setShowText(true);
      setStatus('🧪 Copy is blocked here — select the words below and copy them yourself!');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(36,30,78,0.7)', justifyContent: 'flex-end' }}>
        <View style={{ flex: 1 }} accessibilityLabel="Close export options" onTouchStart={onClose} />
        <View
          role="alertdialog"
          accessibilityLabel="Share and export options"
          style={[
            {
              backgroundColor: C.bgBot,
              borderTopLeftRadius: radius.card,
              borderTopRightRadius: radius.card,
              padding: 20,
              maxHeight: '88%',
            },
            chunky,
            chunkyShadowSmall,
          ]}
        >
          <View style={{ marginBottom: 12 }}>
            <Bit line={`Time to show the world! How do you want to share “${blueprint.summary.appName}”?`} emojiSize={32} />
          </View>

          <View style={{ gap: 10 }}>
            <BigButton
              label="🖨️ Print my worksheet"
              onPress={() => void doPrint()}
              accessibilityHint="Prints an ink-friendly worksheet with your blueprint and a drawing box"
            />
            {isNative ? (
              <BigButton
                label="📄 Save as PDF"
                variant="secondary"
                onPress={() => void doPdf()}
                accessibilityHint="Saves your blueprint as a PDF file you can share"
              />
            ) : null}
            <BigButton
              label="📋 Share the words"
              variant="secondary"
              onPress={() => void doShareText()}
              accessibilityHint="Copies or shares your blueprint as text"
            />
            {!isNative ? (
              <View
                style={{
                  backgroundColor: C.card,
                  borderRadius: 14,
                  borderWidth: 3,
                  borderColor: C.ink,
                  padding: 10,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted }}>
                  💡 On a phone, you can also save a real PDF file here!
                </Text>
              </View>
            ) : null}
          </View>

          {status ? (
            <View style={{ backgroundColor: C.card, borderRadius: 14, borderWidth: 3, borderColor: C.ink, padding: 12, marginTop: 12 }}>
              <Text style={{ fontSize: 14, fontWeight: '800', color: C.ink, lineHeight: 20 }}>{status}</Text>
            </View>
          ) : null}

          {showText ? (
            <View style={{ backgroundColor: C.card, borderRadius: 14, borderWidth: 3, borderColor: C.ink, padding: 10, marginTop: 10 }}>
              <TextInput
                accessibilityLabel="Your blueprint as text"
                value={buildShareText(blueprint)}
                multiline
                editable={false}
                selectTextOnFocus
                style={{ fontSize: 13, color: C.ink, minHeight: 120, fontWeight: '600' }}
              />
            </View>
          ) : null}

          <View style={{ marginTop: 14, marginBottom: 6 }}>
            <BigButton label="Done ✅" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

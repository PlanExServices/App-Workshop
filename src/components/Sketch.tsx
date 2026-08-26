import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Path, Text as SvgText } from 'react-native-svg';
import { C, chunky, chunkyShadowSmall } from '@/lib/theme';
import { hasSketchContent, strokeD } from '@/lib/domain/sketch';
import { SKETCH_VB_H, SKETCH_VB_W } from '@/lib/domain/types';
import type { SketchData } from '@/lib/domain/types';

export const SKETCH_COLORS: string[] = [C.ink, C.pink, C.green, C.blue, C.orange, C.purple];
const BRUSHES = [10, 22, 40];
const STAMPS = ['⭐', '❤️', '😄', '🎉', '🐶', '🌈', '☀️', '🍕', '⚽', '🔔', '🏆', '📝'];

/** A sticker-style phone frame with the kid's app name in the status bar. */
export function PhoneFrame({ appName, children }: { appName: string; children: ReactNode }) {
  return (
    <View
      style={[
        { backgroundColor: C.ink, borderRadius: 30, padding: 10, maxWidth: 320, width: '100%', alignSelf: 'center' },
        chunky,
        chunkyShadowSmall,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          paddingVertical: 8,
        }}
      >
        <View style={{ width: 44, height: 10, borderRadius: 999, backgroundColor: '#4B4580' }} />
        <Text style={{ color: C.white, fontSize: 12, fontWeight: '800' }} numberOfLines={1}>
          {appName || 'My App'}
        </Text>
        <View style={{ width: 44, height: 10, borderRadius: 999, backgroundColor: '#4B4580' }} />
      </View>
      <View style={{ backgroundColor: '#FFFFFF', borderRadius: 18, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

function SketchSvgContent({ sketch }: { sketch: SketchData }) {
  return (
    <Svg viewBox={`0 0 ${SKETCH_VB_W} ${SKETCH_VB_H}`} style={{ flex: 1 }} preserveAspectRatio="none">
      {sketch.strokes.map((s, i) => (
        <Path
          key={`s${i}`}
          d={strokeD(s)}
          stroke={s.color}
          strokeWidth={s.width}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {sketch.stamps.map((t, i) => (
        <SvgText key={`t${i}`} x={t.x} y={t.y} fontSize={t.size} textAnchor="middle">
          {t.emoji}
        </SvgText>
      ))}
    </Svg>
  );
}

/** Read-only sketch display for the portfolio screen. */
export function SketchView({ sketch, appName }: { sketch?: SketchData; appName: string }) {
  const content = hasSketchContent(sketch);
  return (
    <PhoneFrame appName={appName}>
      <View
        accessibilityLabel="First screen sketch"
        style={{ aspectRatio: SKETCH_VB_W / SKETCH_VB_H, backgroundColor: '#FFFFFF' }}
      >
        {content && sketch ? (
          <SketchSvgContent sketch={sketch} />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <Text style={{ fontSize: 40 }}>🎨</Text>
            <Text style={{ fontSize: 15, fontWeight: '800', color: C.muted, textAlign: 'center', marginTop: 6 }}>
              Not sketched yet — grab paper or come back to draw!
            </Text>
          </View>
        )}
      </View>
    </PhoneFrame>
  );
}

function ToolButton({
  children,
  selected,
  onPress,
  label,
}: {
  children: ReactNode;
  selected: boolean;
  onPress: () => void;
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          width: 48,
          height: 48,
          borderRadius: 999,
          backgroundColor: selected ? C.yellow : C.card,
        },
        chunky,
        selected ? { borderColor: C.pink, borderWidth: 4 } : null,
      ]}
    >
      {children}
    </Pressable>
  );
}

/** Interactive drawing canvas: finger drawing + emoji stamps + undo/clear. */
export function SketchCanvas({
  value,
  onChange,
  appName,
}: {
  value: SketchData;
  onChange: (next: SketchData) => void;
  appName: string;
}) {
  const [color, setColor] = useState(SKETCH_COLORS[0]);
  const [brush, setBrush] = useState(BRUSHES[1]);
  const [stamp, setStamp] = useState<string | null>(null);
  const sizeRef = useRef<{ w: number; h: number } | null>(null);
  const drawingRef = useRef(false);
  const historyRef = useRef<('stroke' | 'stamp')[]>([]);

  const vb = (lx: number, ly: number): { x: number; y: number } => {
    const s = sizeRef.current ?? { w: 300, h: 480 };
    const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
    return { x: clamp((lx / s.w) * SKETCH_VB_W, SKETCH_VB_W), y: clamp((ly / s.h) * SKETCH_VB_H, SKETCH_VB_H) };
  };

  const commit = (next: SketchData): void => {
    onChange(hasSketchContent(next) ? { ...next, skipped: false } : next);
  };

  const grant = (lx: number, ly: number): void => {
    const p = vb(lx, ly);
    if (stamp) {
      historyRef.current.push('stamp');
      commit({ ...value, stamps: [...value.stamps, { emoji: stamp, x: p.x, y: p.y, size: 150 }] });
      return;
    }
    drawingRef.current = true;
    historyRef.current.push('stroke');
    commit({ ...value, strokes: [...value.strokes, { color, width: brush, points: [p] }] });
  };

  const move = (lx: number, ly: number): void => {
    if (!drawingRef.current || stamp) return;
    const p = vb(lx, ly);
    const strokes = value.strokes;
    const last = strokes[strokes.length - 1];
    if (!last || last.points.length === 0) return;
    const prev = last.points[last.points.length - 1];
    const dist = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (dist < 6) return;
    const next = strokes.map((s, i) =>
      i === strokes.length - 1 ? { ...s, points: [...s.points, p] } : s
    );
    commit({ ...value, strokes: next });
  };

  const undo = (): void => {
    const lastAction = historyRef.current.pop();
    if (lastAction === 'stroke' && value.strokes.length > 0) {
      commit({ ...value, strokes: value.strokes.slice(0, -1) });
    } else if (lastAction === 'stamp' && value.stamps.length > 0) {
      commit({ ...value, stamps: value.stamps.slice(0, -1) });
    } else {
      // fall back to whichever has content
      if (value.strokes.length > 0) commit({ ...value, strokes: value.strokes.slice(0, -1) });
      else if (value.stamps.length > 0) commit({ ...value, stamps: value.stamps.slice(0, -1) });
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <PhoneFrame appName={appName}>
        <View
          accessibilityLabel="Drawing canvas"
          accessibilityHint="Draw with your finger, or tap to place the selected sticker"
          style={{ aspectRatio: SKETCH_VB_W / SKETCH_VB_H, backgroundColor: '#FFFFFF' }}
          onLayout={(e) => {
            sizeRef.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height };
          }}
          onStartShouldSetResponder={() => true}
          onResponderGrant={(e) => grant(e.nativeEvent.locationX, e.nativeEvent.locationY)}
          onResponderMove={(e) => move(e.nativeEvent.locationX, e.nativeEvent.locationY)}
          onResponderRelease={() => {
            drawingRef.current = false;
          }}
          onResponderTerminate={() => {
            drawingRef.current = false;
          }}
        >
          <SketchSvgContent sketch={value} />
        </View>
      </PhoneFrame>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Text style={{ color: C.white, fontWeight: '900', fontSize: 12 }}>PEN</Text>
        {SKETCH_COLORS.map((c) => (
          <ToolButton
            key={c}
            label={`Color ${c}`}
            selected={!stamp && color === c}
            onPress={() => {
              setColor(c);
              setStamp(null);
            }}
          >
            <View style={{ width: 26, height: 26, borderRadius: 999, backgroundColor: c }} />
          </ToolButton>
        ))}
        {BRUSHES.map((b) => (
          <ToolButton key={b} label={`Brush size ${b}`} selected={!stamp && brush === b} onPress={() => { setBrush(b); setStamp(null); }}>
            <View style={{ width: 8 + b / 3, height: 8 + b / 3, borderRadius: 999, backgroundColor: C.ink }} />
          </ToolButton>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Text style={{ color: C.white, fontWeight: '900', fontSize: 12 }}>STICKERS</Text>
        {STAMPS.map((s) => (
          <ToolButton key={s} label={`Sticker ${s}`} selected={stamp === s} onPress={() => setStamp(stamp === s ? null : s)}>
            <Text style={{ fontSize: 22 }}>{s}</Text>
          </ToolButton>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Undo"
            onPress={undo}
            style={[{ alignItems: 'center', padding: 12, borderRadius: 14, backgroundColor: C.card, minHeight: 48 }, chunky]}
          >
            <Text style={{ fontSize: 16, fontWeight: '900', color: C.ink }}>↩️ Undo</Text>
          </Pressable>
        </View>
        <View style={{ flex: 1 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear drawing"
            onPress={() => {
              historyRef.current = [];
              commit({ ...value, strokes: [], stamps: [] });
            }}
            style={[{ alignItems: 'center', padding: 12, borderRadius: 14, backgroundColor: C.card, minHeight: 48 }, chunky]}
          >
            <Text style={{ fontSize: 16, fontWeight: '900', color: C.ink }}>🧽 Clear all</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

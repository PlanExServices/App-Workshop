import { Text, View } from 'react-native';
import { C, chunky } from '@/lib/theme';

/** Mission progress: a rocket flies along the bar as missions are completed. */
export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = Math.max(0, Math.min(1, total === 0 ? 0 : done / total)) * 100;
  return (
    <View
      style={{ marginVertical: 10 }}
      accessibilityRole="progressbar"
      accessibilityLabel={`Mission ${done} of ${total} complete`}
    >
      <View
        style={[
          { height: 18, borderRadius: 999, backgroundColor: C.card, overflow: 'hidden' },
          chunky,
        ]}
      >
        <View
          style={{
            width: `${pct}%`,
            height: '100%',
            backgroundColor: C.yellow,
            borderRadius: 999,
          }}
        />
      </View>
      <Text style={{ position: 'absolute', left: `${pct}%`, top: -16, fontSize: 26 }}>
        {pct >= 99 ? '🚀' : '🛸'}
      </Text>
      <Text
        style={{
          textAlign: 'center',
          color: C.white,
          fontWeight: '900',
          fontSize: 13,
          marginTop: 6,
          letterSpacing: 0.5,
        }}
      >
        MISSION {done + 1 > total ? total : done + 1} OF {total}
      </Text>
    </View>
  );
}

import { Component } from 'react';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { chunky, chunkyShadow, C, radius } from '@/lib/theme';

interface Props {
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/** Last-resort error boundary: a crash shows a friendly card, never a blank screen. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error): void {
    // eslint-disable-next-line no-console
    console.error('App crashed:', error);
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children;
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: C.bgMid,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View
          role="alert"
          style={[
            { backgroundColor: C.card, borderRadius: radius.card, padding: 20, width: '100%', maxWidth: 380 },
            chunky,
            chunkyShadow,
          ]}
        >
          <Text style={{ fontSize: 32 }}>😵‍💫</Text>
          <Text style={{ fontSize: 20, fontWeight: '900', color: C.ink, marginTop: 8 }}>
            Oops! Something went sideways.
          </Text>
          <Text style={{ fontSize: 14, color: C.muted, marginTop: 6, lineHeight: 21 }}>
            Refresh the page to try again. Your saved blueprints stay safe on the device.
          </Text>
          <Text style={{ fontSize: 12, color: C.muted, marginTop: 10 }}>
            {String(this.state.error).slice(0, 220)}
          </Text>
        </View>
      </View>
    );
  }
}

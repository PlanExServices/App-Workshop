import { Platform } from 'react-native';

/**
 * In sandboxed preview iframes (opaque origin), window.history.pushState can
 * throw a SecurityError, which would break client-side navigation. Wrap it so
 * the URL simply stops syncing in those environments while navigation keeps
 * working. In a normal browser the original behavior is preserved.
 */
export function installWebHistoryGuard(): void {
  if (Platform.OS !== 'web') return;
  try {
    const w = window as unknown as {
      history?: {
        pushState: (...args: unknown[]) => void;
        replaceState: (...args: unknown[]) => void;
      };
    };
    const h = w.history;
    if (!h) return;
    const wrap = (name: 'pushState' | 'replaceState'): void => {
      const orig = h[name].bind(h);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (h as any)[name] = (...args: unknown[]) => {
        try {
          orig(...args);
        } catch {
          /* sandboxed preview: URL sync unavailable, navigation still works */
        }
      };
    };
    wrap('pushState');
    wrap('replaceState');
  } catch {
    /* guard itself must never break the app */
  }
}

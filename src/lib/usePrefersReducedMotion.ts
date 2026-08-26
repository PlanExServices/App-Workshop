import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * Respect OS "reduce motion" settings. If the platform cannot tell us,
 * default to false (subtle animations only).
 */
export function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let sub: { remove: () => void } | null = null;
    try {
      sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
      AccessibilityInfo.isReduceMotionEnabled()
        .then(setReduce)
        .catch(() => undefined);
    } catch {
      /* not supported in this runtime */
    }
    return () => {
      try {
        sub?.remove();
      } catch {
        /* noop */
      }
    };
  }, []);
  return reduce;
}

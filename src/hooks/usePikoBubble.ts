import { useCallback, useEffect, useRef, useState } from 'react';
import { audioSys } from '../systems/audio';

/** Piko's speech bubble text and voice. The bubble auto-hides after a delay. */
export function usePikoBubble() {
  const [pikoBubbleText, setPikoBubbleText] = useState<string | null>(null);
  const bubbleTimeoutRef = useRef<number | null>(null);

  const showBubble = useCallback((text: string, durationMs = 7500) => {
    setPikoBubbleText(text);
    if (bubbleTimeoutRef.current !== null) {
      window.clearTimeout(bubbleTimeoutRef.current);
    }
    if (durationMs > 0) {
      bubbleTimeoutRef.current = window.setTimeout(() => {
        setPikoBubbleText(null);
      }, durationMs);
    }
  }, []);

  const speak = useCallback((text: string) => {
    audioSys.speak(text);
  }, []);

  useEffect(
    () => () => {
      if (bubbleTimeoutRef.current !== null) {
        window.clearTimeout(bubbleTimeoutRef.current);
      }
    },
    [],
  );

  return { pikoBubbleText, setPikoBubbleText, showBubble, speak };
}

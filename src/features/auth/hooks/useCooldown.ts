import { useCallback, useEffect, useState } from 'react';

/** Seconds before "Resend code" can be pressed again. */
export const RESEND_COOLDOWN = 30;

/**
 * A countdown for "Resend code in 25s". It starts running at once, because the screen opens
 * right after a code was sent. `restart` starts it again after the next send.
 */
export function useCooldown(seconds = RESEND_COOLDOWN) {
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    if (left <= 0) return;
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  const restart = useCallback(() => setLeft(seconds), [seconds]);
  return { left, restart };
}

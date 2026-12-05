"use client";

import * as React from "react";

/**
 * Animates a number from its last shown value to `target` (ease-out), e.g. 0 → 29 on first load, 29 → 28 after
 * an action. Null (still loading) leaves it where it is. Jumps straight there for prefers-reduced-motion.
 */
export function useCountUp(target: number | null, durationMs = 700) {
  const [value, setValue] = React.useState(0);
  const shown = React.useRef(0);

  React.useEffect(() => {
    if (target === null) return;
    const start = shown.current;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : durationMs;
    const t0 = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const progress = duration ? Math.min((now - t0) / duration, 1) : 1;
      const eased = 1 - (1 - progress) ** 3;
      shown.current = Math.round(start + (target - start) * eased);
      setValue(shown.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
}

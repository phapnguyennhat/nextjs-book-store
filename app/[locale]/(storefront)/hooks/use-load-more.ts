"use client";

import * as React from "react";

/**
 * Ref for the last item of a horizontal carousel: calls `onReach` when it scrolls within half a carousel-width of
 * view, so the next slice loads before the reader gets there. Observes only while `enabled`; turning it off during a
 * fetch and back on re-checks right away, so a slice that still leaves the end in view loads the next one too.
 */
export function useLoadMore(onReach: () => void, enabled: boolean) {
  const reach = React.useRef(onReach);
  React.useEffect(() => {
    reach.current = onReach;
  });

  return React.useCallback(
    (node: HTMLElement | null) => {
      if (!node || !enabled) return;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) reach.current();
        },
        // root: the scrolling <ul>; the right margin reaches ahead by half its width
        { root: node.parentElement, rootMargin: "0px 50% 0px 0px" },
      );
      observer.observe(node);
      return () => observer.disconnect();
    },
    [enabled],
  );
}

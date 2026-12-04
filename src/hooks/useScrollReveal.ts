import { useEffect, useRef, useState } from "react";

interface Options {
  /** 0–1 — how much of the element must be visible before triggering. Default: 0.15 */
  threshold?: number;
  /** Shrinks the root viewport to trigger earlier/later. Default: "0px 0px -60px 0px" */
  rootMargin?: string;
  /** When true, animation only fires once and observer disconnects. Default: true */
  once?: boolean;
}

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(
  options: Options = {}
) {
  const ref = useRef<T>(null);
  // Server HTML and browsers without JavaScript must show the content.
  const [visible, setVisible] = useState(true);
  const {
    threshold = 0.15,
    rootMargin = "0px 0px -60px 0px",
    once = true,
  } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let obs: IntersectionObserver | null = null;

    // Defer observer creation by one animation frame.
    //
    // Context: on page navigation, the router root uses useLayoutEffect to
    // scroll to the top (which fires before paint). This useEffect fires
    // AFTER paint — but browsers may still be asynchronously repositioning
    // the viewport. Waiting one rAF (the next paint opportunity) guarantees
    // the scroll position is fully settled at 0 before we start observing,
    // preventing observers from firing during the browser's scroll reset.
    const frameId = requestAnimationFrame(() => {
      const currentEl = ref.current;
      if (!currentEl) return; // element unmounted during the frame — bail safely
      // Animate only content that starts below the viewport, avoiding a flash
      // and delayed paint for headings already visible when hydration finishes.
      if (currentEl.getBoundingClientRect().top >= window.innerHeight) setVisible(false);

      obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) obs!.disconnect();
          } else if (!once) {
            setVisible(false);
          }
        },
        { threshold, rootMargin }
      );

      obs.observe(currentEl);
    });

    return () => {
      cancelAnimationFrame(frameId);
      obs?.disconnect();
    };
  }, [threshold, rootMargin, once]);

  return { ref, visible };
}

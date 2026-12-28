import { useEffect, useRef } from "react";
import Lenis from "lenis";

/**
 * Initializes Lenis smooth scrolling on the public landing page only.
 * Exposes live scroll progress & velocity via a ref without causing React re-renders.
 */
export default function useLenis() {
  const scrollRef = useRef({ progress: 0, velocity: 0, scroll: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
    });

    lenis.on("scroll", ({ progress = 0, velocity = 0, scroll = 0 }) => {
      scrollRef.current.progress = Number.isFinite(progress) ? progress : 0;
      scrollRef.current.velocity = Number.isFinite(velocity) ? velocity : 0;
      scrollRef.current.scroll = Number.isFinite(scroll) ? scroll : 0;
    });

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return scrollRef;
}

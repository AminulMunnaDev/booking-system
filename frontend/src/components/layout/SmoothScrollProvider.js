"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Syncs Lenis smooth scrolling with GSAP ScrollTrigger across the app.
 * Honors prefers-reduced-motion and skips containers marked with data-lenis-prevent.
 */
export default function SmoothScrollProvider({ children }) {
  const pathname = usePathname();
  const lenisRef = useRef(null);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Preserve scroll position when switching between /admin/* tabs; reset on other route changes
  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = pathname;

    const stayingInAdmin = prevPath?.startsWith("/admin") && pathname?.startsWith("/admin");
    if (!stayingInAdmin && lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    }

    const id = requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return children;
}

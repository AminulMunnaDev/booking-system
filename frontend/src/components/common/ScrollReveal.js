"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reusable GSAP ScrollTrigger entrance wrapper for page sections.
 */
export default function ScrollReveal({ children, className = "", y = 20, delay = 0 }) {
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          delay,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
        }
      );
    }, elRef);

    return () => ctx.revert();
  }, [y, delay]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
}

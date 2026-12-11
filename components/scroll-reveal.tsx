"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Content stays visible without JS or when reduced motion is requested. */
export function ScrollReveal({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.remove("foto-reveal-pending");
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    // Never hide content already in the viewport or reached via an anchor.
    if (el.getBoundingClientRect().top > window.innerHeight)
      el.classList.add("foto-reveal-pending");
    observer.observe(el);
    const reveal = () => {
      if (motion.matches) el.classList.remove("foto-reveal-pending");
    };
    const focus = () => el.classList.remove("foto-reveal-pending");
    motion.addEventListener("change", reveal);
    el.addEventListener("focusin", focus);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reveal);
      el.removeEventListener("focusin", focus);
      el.classList.remove("foto-reveal-pending");
    };
  }, []);
  return (
    <div ref={ref} id={id} className={`foto-reveal ${className}`}>
      {children}
    </div>
  );
}

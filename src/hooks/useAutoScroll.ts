"use client";

import { useEffect, useRef } from "react";

const STICK_THRESHOLD_PX = 32;

export function useAutoScroll<T extends HTMLElement>(deps: ReadonlyArray<unknown>) {
  const ref = useRef<T>(null);
  const stuckToBottom = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
      stuckToBottom.current = distFromBottom < STICK_THRESHOLD_PX;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !stuckToBottom.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: reduce ? "auto" : "smooth",
    });
  }, deps);

  return ref;
}

"use client";

import { useEffect, useRef, useState } from "react";

const COUNT_TRANSITION_MS = 240;

export function MessageCounter({ count }: { count: number }) {
  const currentCountRef = useRef(count);
  const animationFrameRef = useRef<number | null>(null);
  const animationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [visibleCount, setVisibleCount] = useState(count);
  const [previousCount, setPreviousCount] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const previous = currentCountRef.current;
    if (count === previous) return;

    currentCountRef.current = count;
    if (animationFrameRef.current) window.cancelAnimationFrame(animationFrameRef.current);
    if (animationTimerRef.current) clearTimeout(animationTimerRef.current);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPreviousCount(null);
      setVisibleCount(count);
      setIsAnimating(false);
      return;
    }

    setPreviousCount(previous);
    setVisibleCount(count);
    setIsAnimating(false);

    animationFrameRef.current = window.requestAnimationFrame(() => {
      setIsAnimating(true);
      animationTimerRef.current = setTimeout(() => {
        setPreviousCount(null);
        setIsAnimating(false);
      }, COUNT_TRANSITION_MS);
    });

    return () => {
      if (animationFrameRef.current) window.cancelAnimationFrame(animationFrameRef.current);
      if (animationTimerRef.current) clearTimeout(animationTimerRef.current);
    };
  }, [count]);

  const width = Math.max(String(visibleCount).length, String(previousCount ?? "").length, 1);

  return (
    <span aria-label={`${count} msg`} aria-live="polite" aria-atomic="true">
      <span
        className="relative inline-block h-[1em] overflow-hidden align-[-0.08em] leading-none tabular-nums"
        style={{ width: `${width}ch` }}
        aria-hidden="true"
      >
        {previousCount !== null && (
          <span
            className={`absolute inset-0 text-center transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isAnimating ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
            }`}
          >
            {previousCount}
          </span>
        )}
        <span
          className={`absolute inset-0 text-center transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            previousCount === null || isAnimating
              ? "translate-y-0 opacity-100"
              : "translate-y-full opacity-0"
          }`}
        >
          {visibleCount}
        </span>
      </span>{" "}
      <span aria-hidden="true">msg</span>
    </span>
  );
}

"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export interface PixelExitOverlayProps {
  onComplete: () => void;
}

const PIXELS = Array.from({ length: 180 }, (_, index) => ({
  left: `${(index % 18) * (100 / 18)}%`,
  top: `${Math.floor(index / 18) * 10}%`,
  color: index % 5 === 0 ? "#3b82f6" : "#ff5555",
  size: index % 3 === 0 ? "var(--pixel-large)" : "var(--pixel-small)",
}));

export function PixelExitOverlay({ onComplete }: PixelExitOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const complete = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      complete();
      return;
    }

    let timeline: gsap.core.Timeline | undefined;
    const context = gsap.context(() => {
      const backdrop = overlay.querySelector<HTMLElement>("[data-pixel-backdrop]");
      const pixelElements = Array.from(overlay.querySelectorAll<HTMLElement>("[data-pixel]"));

      if (!backdrop || pixelElements.length === 0) {
        complete();
        return;
      }

      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const travel = pixelElements.map((pixel) => {
        const bounds = pixel.getBoundingClientRect();
        return {
          x: centerX - (bounds.left + bounds.width / 2),
          y: centerY - (bounds.top + bounds.height / 2),
        };
      });

      timeline = gsap.timeline({ onComplete: complete });
      timeline.to(backdrop, {
        opacity: 1,
        backgroundColor: "#0a0a0a",
        duration: 0.22,
        ease: "power2.in",
      });
      timeline.fromTo(
        pixelElements,
        { opacity: 0, scale: 0.35 },
        {
          opacity: 0.95,
          scale: 1,
          duration: 0.32,
          stagger: { each: 0.004, from: "random" },
          ease: "steps(2)",
        },
        "<0.04",
      );
      timeline.to(
        pixelElements,
        {
          x: (index) => travel[index]?.x ?? 0,
          y: (index) => travel[index]?.y ?? 0,
          scale: 0.15,
          opacity: 0,
          duration: 0.42,
          stagger: { each: 0.003, from: "edges" },
          ease: "power3.in",
        },
        "<0.08",
      );
    }, overlay);

    return () => {
      timeline?.kill();
      context.revert();
    };
  }, [onComplete]);

  return (
    <>
      <div ref={overlayRef} className="pixel-exit-overlay" role="presentation">
        <div className="pixel-exit-overlay__backdrop" data-pixel-backdrop />
        <div className="pixel-exit-overlay__pixels">
          {PIXELS.map((pixel, index) => (
            <span
              key={index}
              data-pixel
              aria-hidden="true"
              className="pixel-exit-overlay__pixel"
              style={{
                left: pixel.left,
                top: pixel.top,
                backgroundColor: pixel.color,
                width: pixel.size,
                height: pixel.size,
              }}
            />
          ))}
        </div>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        Closing portfolio
      </span>
    </>
  );
}

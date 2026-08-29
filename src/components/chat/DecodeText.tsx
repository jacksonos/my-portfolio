"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "01<>/{}[]#%*+";
const INITIAL_HOLD_MS = 120;
const SCRAMBLE_FRAME_MS = 40;
const SCRAMBLE_WINDOW = 9;

export function getDecodeDuration(length: number): number {
  if (length <= 80) return 1400;
  if (length <= 240) return 1400 + ((length - 80) / 160) * 800;
  return Math.min(3000, 2200 + ((length - 240) / 360) * 800);
}

function easeFinalQuarter(progress: number): number {
  if (progress <= 0.75) return progress;

  const tail = (progress - 0.75) / 0.25;
  const easedTail = -(tail ** 3) + tail ** 2 + tail;
  return 0.75 + easedTail * 0.25;
}

function scramble(text: string, revealed: number, frame: number): string {
  const tailLength = Math.min(SCRAMBLE_WINDOW, text.length - revealed);
  let tail = "";

  for (let index = 0; index < tailLength; index += 1) {
    const source = text[revealed + index] ?? "";
    if (/\s/.test(source)) {
      tail += source;
      continue;
    }
    const glyphIndex = (source.charCodeAt(0) + frame * 7 + index * 3) % GLYPHS.length;
    tail += GLYPHS[glyphIndex];
  }

  return text.slice(0, revealed) + tail;
}

interface DecodeTextProps {
  text: string;
  onComplete?: () => void;
}

export function DecodeText({ text, onComplete }: DecodeTextProps) {
  const [display, setDisplay] = useState("");
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(text);
      onCompleteRef.current?.();
      return;
    }

    const totalDuration = getDecodeDuration(text.length);
    const revealDuration = totalDuration - INITIAL_HOLD_MS;
    const startedAt = performance.now();
    let animationFrame = 0;
    let lastScrambleFrame = -1;
    let lastRevealed = -1;

    const animate = (now: number) => {
      const elapsed = now - startedAt;
      const revealElapsed = Math.max(0, elapsed - INITIAL_HOLD_MS);
      const progress = Math.min(1, revealElapsed / revealDuration);
      const revealed = Math.min(text.length, Math.floor(text.length * easeFinalQuarter(progress)));
      const scrambleFrame = Math.floor(elapsed / SCRAMBLE_FRAME_MS);

      if (revealed !== lastRevealed || scrambleFrame !== lastScrambleFrame) {
        setDisplay(progress >= 1 ? text : scramble(text, revealed, scrambleFrame));
        lastRevealed = revealed;
        lastScrambleFrame = scrambleFrame;
      }

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animate);
      } else {
        onCompleteRef.current?.();
      }
    };

    setDisplay(scramble(text, 0, 0));
    animationFrame = window.requestAnimationFrame(animate);

    return () => window.cancelAnimationFrame(animationFrame);
  }, [text]);

  return (
    <span className="grid">
      <span className="sr-only select-none">{text}</span>
      <span
        className="invisible col-start-1 row-start-1 whitespace-pre-line select-none"
        aria-hidden="true"
      >
        {text}
      </span>
      <span className="col-start-1 row-start-1 whitespace-pre-line" aria-hidden="true">
        {display}
      </span>
    </span>
  );
}

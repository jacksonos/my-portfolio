"use client";

import { useEffect, useMemo, useState } from "react";
import { getDecodeDuration } from "./DecodeText";
import { MarkdownResponse } from "./MarkdownResponse";

const GLYPHS = "01<>/{}[]#%*+";
const INITIAL_HOLD_MS = 120;
const SCRAMBLE_FRAME_MS = 40;
const SCRAMBLE_WINDOW = 9;

interface DecodeState {
  revealed: number;
  frame: number;
  complete: boolean;
}

interface HastNode {
  type?: string;
  value?: string;
  children?: HastNode[];
}

export function markdownToDecodeText(markdown: string): string {
  return markdown
    .replace(/^\s*```[^\n]*$/gm, "")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^(\s*)[-+*]\s+/gm, "$1• ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/(`{1,3})(.*?)\1/g, "$2")
    .replace(/\*\*|__|~~/g, "")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,!?:;])/g, "$1$2")
    .replace(/<[^>]*>/g, "")
    .trim();
}

function easeFinalQuarter(progress: number): number {
  if (progress <= 0.75) return progress;

  const tail = (progress - 0.75) / 0.25;
  const easedTail = -(tail ** 3) + tail ** 2 + tail;
  return 0.75 + easedTail * 0.25;
}

export function maskDecodedText(
  value: string,
  start: number,
  revealed: number,
  frame: number,
): string {
  return Array.from(value)
    .map((character, index) => {
      const position = start + index;
      if (position < revealed) return character;
      if (/\s/.test(character)) return character;

      if (position < revealed + SCRAMBLE_WINDOW) {
        const glyphIndex = (character.codePointAt(0)! + frame * 7 + position * 3) % GLYPHS.length;
        return GLYPHS[glyphIndex];
      }

      return " ";
    })
    .join("");
}

function createDecodePlugin(state: DecodeState) {
  return function decodeTextNodes() {
    return (tree: HastNode) => {
      if (state.complete) return;

      let cursor = 0;
      const walk = (node: HastNode) => {
        if (node.type === "text" && typeof node.value === "string") {
          const original = node.value;
          node.value = maskDecodedText(original, cursor, state.revealed, state.frame);
          cursor += Array.from(original).length;
          return;
        }

        for (const child of node.children ?? []) walk(child);
      };

      walk(tree);
    };
  };
}

export function AnimatedMarkdown({ text }: { text: string }) {
  const plainText = useMemo(() => markdownToDecodeText(text), [text]);
  const characterCount = Array.from(plainText).length;
  const [decodeState, setDecodeState] = useState<DecodeState>({
    revealed: 0,
    frame: 0,
    complete: false,
  });

  useEffect(() => {
    if (characterCount === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDecodeState({ revealed: Number.POSITIVE_INFINITY, frame: 0, complete: true });
      return;
    }

    const totalDuration = getDecodeDuration(characterCount);
    const revealDuration = totalDuration - INITIAL_HOLD_MS;
    const startedAt = performance.now();
    let animationFrame = 0;
    let lastScrambleFrame = -1;
    let lastRevealed = -1;

    setDecodeState({ revealed: 0, frame: 0, complete: false });

    const animate = (now: number) => {
      const elapsed = now - startedAt;
      const revealElapsed = Math.max(0, elapsed - INITIAL_HOLD_MS);
      const progress = Math.min(1, revealElapsed / revealDuration);
      const revealed = Math.min(
        characterCount,
        Math.floor(characterCount * easeFinalQuarter(progress)),
      );
      const scrambleFrame = Math.floor(elapsed / SCRAMBLE_FRAME_MS);

      if (progress >= 1) {
        setDecodeState({
          revealed: Number.POSITIVE_INFINITY,
          frame: scrambleFrame,
          complete: true,
        });
        return;
      }

      if (revealed !== lastRevealed || scrambleFrame !== lastScrambleFrame) {
        setDecodeState({ revealed, frame: scrambleFrame, complete: false });
        lastRevealed = revealed;
        lastScrambleFrame = scrambleFrame;
      }

      animationFrame = window.requestAnimationFrame(animate);
    };

    animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(animationFrame);
  }, [characterCount, text]);

  const decodePlugins = useMemo(
    () => (decodeState.complete ? [] : [createDecodePlugin(decodeState)]),
    [decodeState],
  );

  return (
    <div className="grid min-w-0">
      {!decodeState.complete && (
        <>
          <div className="invisible col-start-1 row-start-1 min-w-0 select-none" aria-hidden="true">
            <MarkdownResponse text={text} interactive={false} />
          </div>
          <span className="sr-only select-none">{plainText}</span>
        </>
      )}
      <div
        className="col-start-1 row-start-1 min-w-0"
        aria-hidden={decodeState.complete ? undefined : true}
      >
        <MarkdownResponse
          text={text}
          rehypePlugins={decodePlugins}
          interactive={decodeState.complete}
        />
      </div>
    </div>
  );
}

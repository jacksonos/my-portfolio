"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

const EXIT_DURATION_MS = 300;

export function SuggestedQuestions({ onPick }: { onPick: (q: string) => void }) {
  const t = useTranslations("hero");
  const questions = t.raw("suggestedQuestions") as string[];
  const [hasEntered, setHasEntered] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const entranceFrameRef = useRef<number | null>(null);
  const isExiting = selectedQuestion !== null;

  useEffect(() => {
    entranceFrameRef.current = window.requestAnimationFrame(() => setHasEntered(true));

    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (entranceFrameRef.current) window.cancelAnimationFrame(entranceFrameRef.current);
    };
  }, []);

  function handlePick(question: string) {
    if (isExiting) return;

    setSelectedQuestion(question);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    exitTimerRef.current = setTimeout(
      () => onPick(question),
      prefersReducedMotion ? 0 : EXIT_DURATION_MS,
    );
  }

  return (
    <div
      className={`grid shrink-0 overflow-hidden transition-[grid-template-rows,margin,opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isExiting
          ? "mt-0 -translate-y-1 grid-rows-[0fr] opacity-0"
          : hasEntered
            ? "mt-3 translate-y-0 grid-rows-[1fr] opacity-100"
            : "mt-3 translate-y-1 grid-rows-[1fr] opacity-0"
      }`}
    >
      <div className="min-h-0 overflow-hidden">
        <div className="grid grid-cols-1 gap-2 pt-px sm:grid-cols-2">
          {questions.map((question, index) => {
            const isSelected = selectedQuestion === question;

            return (
              <button
                key={question}
                type="button"
                onClick={() => handlePick(question)}
                disabled={isExiting}
                style={{ transitionDelay: isExiting ? `${index * 20}ms` : "0ms" }}
                className={`group min-h-11 rounded-lg border bg-[var(--color-bg)]/60 px-3 py-2 text-left font-mono text-sm transition-[border-color,color,background-color,opacity,transform] duration-200 motion-reduce:transition-none ${
                  isExiting ? "-translate-y-1 opacity-0" : "translate-y-0 opacity-100"
                } ${
                  isSelected
                    ? "border-[var(--color-accent)] text-[var(--color-fg)]"
                    : "border-[var(--color-border)] text-[var(--color-muted)] hover:-translate-y-px hover:border-[var(--color-accent)] hover:text-[var(--color-fg)]"
                }`}
              >
                <span
                  className="mr-2 text-[var(--color-accent)] transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  ›
                </span>
                {question}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

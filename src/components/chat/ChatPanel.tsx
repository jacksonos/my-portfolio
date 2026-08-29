"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Message, Status } from "@/hooks/useChat";
import { PromptInput } from "@/components/terminal/PromptInput";
import { MessageCounter } from "./MessageCounter";
import { MessageList } from "./MessageList";
import { SuggestedQuestions } from "./SuggestedQuestions";

const RESET_TRANSITION_MS = 260;

export function ChatPanel({
  messages,
  status,
  send,
  reset,
}: {
  messages: Message[];
  status: Status;
  send: (content: string) => void | Promise<void>;
  reset: () => void;
}) {
  const t = useTranslations("chat");
  const heroT = useTranslations("hero");
  const [isResetting, setIsResetting] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetFrameRef = useRef<number | null>(null);
  const userMessageCount = messages.reduce(
    (total, message) => total + (message.role === "user" ? 1 : 0),
    0,
  );

  useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      if (resetFrameRef.current) window.cancelAnimationFrame(resetFrameRef.current);
    },
    [],
  );

  function handleReset() {
    if (isResetting) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reset();
      return;
    }

    setIsResetting(true);
    resetTimerRef.current = setTimeout(() => {
      reset();
      resetFrameRef.current = window.requestAnimationFrame(() => setIsResetting(false));
    }, RESET_TRANSITION_MS);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="mb-3 flex shrink-0 items-start justify-between gap-4 border-b border-[var(--color-border)] pb-3">
        <div>
          <div className="font-mono text-sm text-[var(--color-fg)]">
            <span className="text-[var(--color-accent)]">$</span> {t("title")}
          </div>
          <p className="mt-1 font-mono text-[11px] text-[var(--color-muted)]">
            michel.ai · <MessageCounter count={isResetting ? 0 : userMessageCount} />
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            disabled={isResetting}
            className={`rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-[border-color,color,background-color,opacity,transform] duration-200 ease-out motion-reduce:transition-none ${
              isResetting
                ? "scale-95 border-[var(--color-accent)] bg-[color-mix(in_srgb,var(--color-accent)_8%,transparent)] text-[var(--color-accent)] opacity-0"
                : "scale-100 border-[var(--color-border)] text-[var(--color-muted)] opacity-100 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
            }`}
          >
            {t("reset")}
          </button>
        )}
      </div>
      <div
        className={`flex min-h-0 flex-1 transition-[opacity,filter,transform] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isResetting ? "-translate-y-1 opacity-0 blur-[2px]" : "translate-y-0 opacity-100"
        }`}
        aria-hidden={isResetting}
      >
        <MessageList messages={messages} status={status} />
      </div>
      {messages.length === 0 && <SuggestedQuestions onPick={send} />}
      <PromptInput placeholder={heroT("placeholder")} onSubmit={send} status={status} />
    </div>
  );
}

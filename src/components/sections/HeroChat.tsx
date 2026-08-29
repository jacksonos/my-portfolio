"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/lib/content-types";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useChat } from "@/hooks/useChat";
import { TerminalWindow } from "@/components/terminal/TerminalWindow";
import { TypewriterText } from "@/components/terminal/TypewriterText";
import { ChatPanel } from "@/components/chat/ChatPanel";

export function HeroChat({ locale }: { locale: Locale }) {
  const t = useTranslations("hero");
  const bootLines = t.raw("boot") as string[];
  const reduceMotion = useReducedMotion();
  const { messages, status, send, reset } = useChat(locale);
  const [booted, setBooted] = useState(false);
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setLineIndex(bootLines.length);
      setBooted(true);
      return;
    }
    if (lineIndex >= bootLines.length) {
      setBooted(true);
      return;
    }

    const id = setTimeout(() => setLineIndex((index) => index + 1), 300);
    return () => clearTimeout(id);
  }, [lineIndex, bootLines.length, reduceMotion]);

  useEffect(() => {
    function onSendEvent(event: Event) {
      const detail = (event as CustomEvent<{ query: string }>).detail;
      if (detail?.query) void send(detail.query);
    }

    window.addEventListener("chat:send", onSendEvent);
    return () => window.removeEventListener("chat:send", onSendEvent);
  }, [send]);

  return (
    <main
      id="hero-chat"
      className="portfolio-shell flex h-dvh w-full items-center justify-center overflow-hidden p-2 sm:p-4 lg:p-6"
    >
      <TerminalWindow title={`michel@portfolio: ~/interactive — ${locale}`} className="max-w-6xl">
        <div className="flex h-full min-h-0 flex-col overflow-hidden p-3 font-mono text-sm sm:p-5">
          <div
            className={`shrink-0 space-y-1 overflow-hidden transition-all duration-500 ${
              booted ? "max-h-0 opacity-0" : "max-h-36 opacity-100"
            }`}
            aria-hidden={booted}
          >
            {bootLines.slice(0, lineIndex).map((line, index) => (
              <div key={line}>
                <span className="text-[var(--color-muted)]">
                  [{(index + 1).toString().padStart(2, "0")}/{bootLines.length}]
                </span>{" "}
                <TypewriterText text={line} speed={reduceMotion ? 0 : 20} />
              </div>
            ))}
          </div>
          {booted && <ChatPanel messages={messages} status={status} send={send} reset={reset} />}
        </div>
      </TerminalWindow>
    </main>
  );
}

"use client";

import { useCallback, useState } from "react";
import { matchIntent } from "@/lib/intents";
import { INTENTS } from "@/lib/intent-data";
import type { Locale } from "@/lib/content-types";

export type Message =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; source: "scripted" | "llm" };

export type Status = "idle" | "thinking" | "error";

const SCRIPTED_THINKING_DELAY_MS = 850;
const REDUCED_MOTION_DELAY_MS = 250;

function getScriptedThinkingDelay(): number {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? REDUCED_MOTION_DELAY_MS
    : SCRIPTED_THINKING_DELAY_MS;
}

function cleanStream(s: string): string {
  return s.replace(/^\s*\n+/, "").replace(/\n{3,}/g, "\n\n");
}

export function useChat(locale: Locale) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<Status>("idle");

  const send = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed) return;

      setMessages((m) => [...m, { role: "user", content: trimmed }]);
      const match = matchIntent(trimmed, locale, INTENTS);
      if (match) {
        setStatus("thinking");
        await new Promise((resolve) => setTimeout(resolve, getScriptedThinkingDelay()));
        setMessages((m) => [
          ...m,
          { role: "assistant", content: match.answer, source: "scripted" },
        ]);
        setStatus("idle");
        return;
      }

      setStatus("thinking");
      const controller = new AbortController();
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            messages: [...messages, { role: "user", content: trimmed }],
            locale,
          }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) throw new Error(`status ${response.status}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulated = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
        }
        accumulated += decoder.decode();
        const responseContent = cleanStream(accumulated);
        if (!responseContent) throw new Error("Empty LLM response");

        setMessages((current) => [
          ...current,
          { role: "assistant", content: responseContent, source: "llm" },
        ]);
        setStatus("idle");
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setStatus("error");
        setMessages((current) => [
          ...current,
          {
            role: "assistant",
            content:
              locale === "es"
                ? "No puedo conectar con mi IA ahora mismo. Intenta una pregunta común como 'experiencia' o 'proyectos'."
                : "I can't reach my AI right now. Try a common question like 'experience' or 'projects'.",
            source: "scripted",
          },
        ]);
        setStatus("idle");
      }
    },
    [locale, messages],
  );

  const reset = useCallback(() => {
    setMessages([]);
    setStatus("idle");
  }, []);

  return { messages, status, send, reset };
}

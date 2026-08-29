import { streamText } from "ai";
import type { Locale } from "./content-types";
import { getLLMProvider } from "./llm-provider";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const LANG_REMINDER: Record<Locale, string> = {
  en: "Respond in English.",
  es: "Responde en español, sin código de mezcla.",
};

export function createChatStream(opts: {
  systemPrompt: string;
  history: ChatMessage[];
  userMessage: string;
  locale: Locale;
  signal?: AbortSignal;
}) {
  const provider = getLLMProvider();
  const model = process.env.LLM_MODEL ?? "llama-3.3-70b-versatile";
  const MAX_HISTORY_CHARS = 2000;
  const messages = [
    ...opts.history.slice(-10).map((message) => {
      const content =
        message.content.length > MAX_HISTORY_CHARS
          ? message.content.slice(0, MAX_HISTORY_CHARS) + "…"
          : message.content;
      return { role: message.role, content };
    }),
    { role: "user" as const, content: opts.userMessage },
  ];

  return streamText({
    model: provider(model),
    system: `${opts.systemPrompt}\n\n${LANG_REMINDER[opts.locale]}`,
    messages,
    temperature: 0.3,
    abortSignal: opts.signal,
  });
}

/**
 * Strips model reasoning blocks (`<think>...</think>`) from a streamed text
 * source. Handles blocks split across multiple chunks via a small buffer.
 */
export function stripThinkingTransform(): TransformStream<string, string> {
  let pending = "";
  let inside = false;

  const flush = (controller: TransformStreamDefaultController<string>, text: string) => {
    if (text) controller.enqueue(text);
  };

  return new TransformStream<string, string>({
    transform(chunk, controller) {
      pending += chunk;
      let cursor = 0;
      let out = "";
      const OPEN = "<think>";
      const CLOSE = "</think>";

      while (cursor < pending.length) {
        if (!inside) {
          const open = pending.indexOf(OPEN, cursor);
          if (open === -1) {
            out += pending.slice(cursor);
            pending = "";
            cursor = pending.length;
            break;
          }
          out += pending.slice(cursor, open);
          cursor = open + OPEN.length;
          inside = true;
        } else {
          const close = pending.indexOf(CLOSE, cursor);
          if (close === -1) {
            pending = pending.slice(cursor);
            flush(controller, out);
            return;
          }
          cursor = close + CLOSE.length;
          inside = false;
        }
      }

      pending = inside ? pending.slice(cursor) : "";
      flush(controller, out);
    },
    flush(controller) {
      if (!inside && pending) controller.enqueue(pending);
    },
  });
}

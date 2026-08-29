"use client";

import { useAutoScroll } from "@/hooks/useAutoScroll";
import type { Message as MessageT, Status } from "@/hooks/useChat";
import { Message } from "./Message";
import { ThinkingMessage } from "./ThinkingMessage";

export function MessageList({ messages, status }: { messages: MessageT[]; status: Status }) {
  const ref = useAutoScroll<HTMLDivElement>([messages, status]);

  return (
    <div
      ref={ref}
      role="log"
      aria-live="polite"
      aria-relevant="additions text"
      className="terminal-scrollbar min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto py-1 pr-2 overscroll-contain"
    >
      {messages.map((message, index) => (
        <Message key={index} message={message} />
      ))}
      {status === "thinking" && <ThinkingMessage />}
    </div>
  );
}

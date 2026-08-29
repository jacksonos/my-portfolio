"use client";

import type { Message as MessageT } from "@/hooks/useChat";
import { AnimatedMarkdown } from "./AnimatedMarkdown";

export function Message({ message }: { message: MessageT }) {
  if (message.role === "user") {
    return (
      <div className="font-mono text-sm">
        <span className="text-[var(--color-accent)]">michel@portfolio</span>
        <span className="text-[var(--color-muted)]"> → </span>
        <span>{message.content}</span>
      </div>
    );
  }

  return (
    <div className="chat-response-enter mt-2 border-l-2 border-[var(--color-border)] pl-4 font-mono text-sm">
      <div className="text-xs text-[var(--color-muted)]">assistant [ai]</div>
      <div className="mt-1 min-w-0">
        <AnimatedMarkdown text={message.content} />
      </div>
    </div>
  );
}

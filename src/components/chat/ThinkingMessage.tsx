"use client";

import { useTranslations } from "next-intl";

export function ThinkingMessage() {
  const t = useTranslations("chat");
  const label = t("thinking").replace(/\.+$/, "");

  return (
    <div
      role="status"
      aria-live="polite"
      className="chat-thinking-response border-l-2 border-[var(--color-border)] pl-4 font-mono"
    >
      <div className="text-xs text-[var(--color-muted)]">assistant [ai]</div>
      <div className="mt-2 flex items-center gap-2.5 text-sm">
        <span className="chat-agent-orbit" aria-hidden="true">
          <span />
        </span>
        <span className="chat-thinking-label">{label}</span>
      </div>
      <div className="chat-thinking-track mt-2" aria-hidden="true" />
    </div>
  );
}

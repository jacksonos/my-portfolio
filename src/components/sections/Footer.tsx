"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";

export function Footer() {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- reserved for localized footer navigation
  const t = useTranslations("nav");
  const [exited, setExited] = useState(false);

  if (exited) {
    return (
      <div className="fixed inset-0 z-50 bg-black text-green-400 font-mono flex items-center justify-center text-2xl">
        <span>Connection to portfolio closed.</span>
      </div>
    );
  }

  return (
    <footer className="border-t border-[var(--color-border)] py-6 px-6 max-w-3xl mx-auto text-xs font-mono text-[var(--color-muted)] flex items-center gap-2">
      <span>~/michel $</span>
      <button
        type="button"
        onClick={() => setExited(true)}
        className="text-[var(--color-accent)] hover:underline"
        aria-label="Exit"
      >
        exit
      </button>
      <span className="ml-auto">© {new Date().getFullYear()} Michel</span>
    </footer>
  );
}

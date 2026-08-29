import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/locale/LocaleSwitcher";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function TerminalWindow({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`terminal-window flex h-full w-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] ${className}`}
    >
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg)]/90 px-3 backdrop-blur sm:px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56] sm:h-3 sm:w-3" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e] sm:h-3 sm:w-3" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f] sm:h-3 sm:w-3" />
        </div>
        <span className="min-w-0 truncate font-mono text-[11px] text-[var(--color-muted)] sm:ml-2 sm:text-xs">
          {title}
        </span>
        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <span className="mr-1 hidden items-center gap-1.5 font-mono text-[10px] text-[var(--color-muted)] sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#27c93f] shadow-[0_0_8px_#27c93f]" />
            online
          </span>
          <LocaleSwitcher />
          <ThemeToggle />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

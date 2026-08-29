"use client";
import { useTranslations } from "next-intl";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const t = useTranslations("common");
  const { theme, toggle, mounted } = useTheme();
  if (!mounted) return null;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t("themeSwitch")}
      className="px-2 py-1 text-xs font-mono border border-[var(--color-border)] rounded hover:bg-[var(--color-accent)] hover:text-black transition-colors"
    >
      {theme === "dark" ? "☀ light" : "☾ dark"}
    </button>
  );
}
